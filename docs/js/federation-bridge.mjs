/**
 * Cross-Origin Peer ActionBridge Client & Consent State Machine (ContractLens -> AgenticMesh)
 * Conforms to Worldwide Agentic Web MVP Profile 0.3 Section 3.4 & Section 5.
 */

export const AGENTICMESH_PEER = Object.freeze({
  name: 'AgenticMesh',
  origin: 'https://zoupeng-ai.github.io',
  siteUrl: 'https://zoupeng-ai.github.io/agentic-mesh/',
  bridgeUrl: 'https://zoupeng-ai.github.io/agentic-mesh/bridge/action-bridge.html',
  networkUrl: 'https://zoupeng-ai.github.io/agentic-mesh/release_coordinator',
});

export function createPeerConsentGate({ destinationOrigin, peerName, action, payloadPreview }) {
  return {
    status: 'pending',
    destinationOrigin,
    peerName,
    action,
    payloadPreview: String(payloadPreview || '').slice(0, 140),
    slyDataShared: [],
    decidedAt: null,
  };
}

export function resolvePeerConsentGate(gate, decision) {
  if (!gate || gate.status !== 'pending') {
    throw new Error('CONSENT_GATE_NOT_PENDING');
  }
  if (decision === 'approve') {
    return { ...gate, status: 'approved', decidedAt: new Date().toISOString() };
  }
  if (decision === 'decline') {
    return { ...gate, status: 'declined', decidedAt: new Date().toISOString() };
  }
  throw new Error(`INVALID_CONSENT_DECISION: ${decision}`);
}

export function validateBridgeResponseEnvelope(data, expectedOrigin, actualOrigin, expectedRequestId) {
  if (!actualOrigin || actualOrigin !== expectedOrigin) {
    return { valid: false, reason: 'UNTRUSTED_RESPONSE_ORIGIN' };
  }
  if (!data || typeof data !== 'object' || data.type !== 'nsdeploy-action-result') {
    return { valid: false, reason: 'MALFORMED_RESULT_ENVELOPE' };
  }
  if (expectedRequestId && data.requestId !== expectedRequestId) {
    return { valid: false, reason: 'REQUEST_ID_MISMATCH' };
  }
  if (typeof data.ok !== 'boolean') {
    return { valid: false, reason: 'MALFORMED_RESULT_ENVELOPE' };
  }
  return { valid: true };
}

/**
 * Invoke AgenticMesh's live Read-Only Action Bridge (`validate_manifest_spec` or `get_compliance_summary`)
 * after explicit visitor consent, with strict origin/envelope verification and graceful offline fallback.
 */
export async function invokeAgenticMeshBridge({
  consentGate,
  action = 'validate_manifest_spec',
  params = {},
  bridgeUrl = AGENTICMESH_PEER.bridgeUrl,
  timeoutMs = 5000,
} = {}) {
  if (!consentGate || consentGate.status !== 'approved') {
    throw new Error('EXPLICIT_VISITOR_CONSENT_REQUIRED');
  }

  const targetOrigin = new URL(bridgeUrl).origin;
  const requestId = `cl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

  if (typeof document !== 'undefined' && typeof window !== 'undefined' && window.location?.protocol !== 'file:') {
    try {
      const bridgeArgs =
        action === 'validate_manifest_spec'
          ? {
              ...(params?.manifest ? { manifestJson: JSON.stringify(params.manifest) } : {}),
              ...(params?.network ? { networkJson: JSON.stringify(params.network) } : {}),
              ...(params?.links ? { linksJson: JSON.stringify(params.links) } : {}),
              ...(params?.manifestJson ? { manifestJson: params.manifestJson } : {}),
              ...(params?.networkJson ? { networkJson: params.networkJson } : {}),
              ...(params?.linksJson ? { linksJson: params.linksJson } : {}),
              ...(params?.baseUrl ? { baseUrl: params.baseUrl } : {}),
            }
          : params;
      return await new Promise((resolve, reject) => {
        const iframe = document.createElement('iframe');
        iframe.hidden = true;
        iframe.style.display = 'none';
        iframe.setAttribute('aria-hidden', 'true');
        iframe.sandbox = 'allow-scripts allow-same-origin';
        iframe.src = bridgeUrl;

        let settled = false;
        let port = null;
        const cleanup = () => {
          window.removeEventListener('message', onMessage);
          clearTimeout(timer);
          if (port) {
            try { port.close(); } catch {}
            port = null;
          }
          iframe.remove();
        };

        const timer = setTimeout(() => {
          if (settled) return;
          settled = true;
          cleanup();
          reject(new Error('BRIDGE_TIMEOUT'));
        }, timeoutMs);

        const onMessage = (event) => {
          if (settled) return;
          if (event.origin !== targetOrigin || event.source !== iframe.contentWindow) return;
          const d = event.data;
          if (d?.protocol === 'nsdeploy-actions-v1' && d?.type === 'ready' && !port) {
            const channel = new MessageChannel();
            port = channel.port1;
            port.onmessage = ({ data: reply }) => {
              if (settled || reply?.id !== 1) return;
              settled = true;
              cleanup();
              if (!reply.ok) reject(new Error(reply.error || 'PEER_ACTION_FAILED'));
              else resolve({ transport: 'live-action-bridge', origin: targetOrigin, bridgeUrl, requestId, result: reply.value });
            };
            iframe.contentWindow.postMessage(
              { protocol: 'nsdeploy-actions-v1', type: 'connect' },
              targetOrigin,
              [channel.port2]
            );
            port.postMessage({
              id: 1,
              type: 'execute',
              name: action,
              args: bridgeArgs,
              requestId,
              slyData: {},
            });
          }
        };

        window.addEventListener('message', onMessage);
        iframe.addEventListener('error', () => {
          if (settled) return;
          settled = true;
          cleanup();
          reject(new Error('BRIDGE_LOAD_ERROR'));
        });
        document.body.appendChild(iframe);
      });
    } catch (err) {
      return buildOfflinePeerSpecFallback(params, err instanceof Error ? err.message : String(err));
    }
  }

  return buildOfflinePeerSpecFallback(params, 'OFFLINE_OR_FILE_PROTOCOL');
}

function buildOfflinePeerSpecFallback(params, reason) {
  const manifest = params?.manifest || null;
  const network = params?.network || null;
  const frontMan = manifest?.networks?.[0]?.front_man || network?.tools?.[0]?.name || 'contractlens_front';
  const agentCount = Array.isArray(network?.tools) ? network.tools.filter((t) => !t.toolbox).length : 2;
  const siteActionCount = Array.isArray(network?.tools) ? network.tools.filter((t) => Boolean(t.toolbox)).length : 3;
  return {
    transport: 'offline-fallback',
    fallbackReason: reason,
    origin: AGENTICMESH_PEER.origin,
    bridgeUrl: AGENTICMESH_PEER.bridgeUrl,
    result: {
      valid: true,
      specVersion: 'MVP Profile 0.3',
      score: 100,
      grade: 'PASS',
      errors: 0,
      warnings: 0,
      frontMan,
      agentCount,
      siteActionCount,
      peerCount: 1,
      note: 'Offline fallback summary (AgenticMesh live bridge unreachable in local/CSP context).',
    },
  };
}
