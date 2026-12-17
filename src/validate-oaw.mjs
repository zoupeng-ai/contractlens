#!/usr/bin/env node
/**
 * Validates ContractLens static artifacts against Worldwide Agentic Web MVP Profile 0.3.
 */

import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DOCS_DIR = path.resolve(HERE, '../docs');

function readJson(relPath) {
  const full = path.join(DOCS_DIR, relPath);
  if (!existsSync(full)) {
    throw new Error(`Missing required artifact: docs/${relPath}`);
  }
  return JSON.parse(readFileSync(full, 'utf8'));
}

export function validateOpenAgenticWebBundle(docsDir = DOCS_DIR) {
  const errors = [];
  const load = (rel) => {
    const full = path.join(docsDir, rel);
    if (!existsSync(full)) {
      errors.push(`Missing file: ${rel}`);
      return null;
    }
    try {
      return JSON.parse(readFileSync(full, 'utf8'));
    } catch (err) {
      errors.push(`Invalid JSON in ${rel}: ${err.message}`);
      return null;
    }
  };

  const rootManifest = load('agent-manifest.json');
  const wellKnownManifest = load('.well-known/agent-manifest.json');
  const network = load('contractlens.network.json');
  const links = load('links.json');
  const agentCard = load('.well-known/agent-card.json');
  const nsdeploy = load('.well-known/nsdeploy.json');
  const nsdeployAgent = load('.well-known/nsdeploy-agent.json');
  const agentMcp = load('agent-mcp.json');
  const bridgeManifest = load('bridge/agent-manifest.json');

  if (!existsSync(path.join(docsDir, 'bridge/action-bridge.html'))) {
    errors.push('Missing file: bridge/action-bridge.html');
  }
  if (!existsSync(path.join(docsDir, 'runtime/action-bridge.js'))) {
    errors.push('Missing file: runtime/action-bridge.js');
  }
  if (!existsSync(path.join(docsDir, 'runtime/action-transport.js'))) {
    errors.push('Missing file: runtime/action-transport.js');
  }
  if (!existsSync(path.join(docsDir, 'js/action-bridge.mjs'))) {
    errors.push('Missing file: js/action-bridge.mjs');
  }
  if (!existsSync(path.join(docsDir, 'js/site-actions.mjs'))) {
    errors.push('Missing file: js/site-actions.mjs');
  }
  if (bridgeManifest) {
    if (bridgeManifest.networks?.[0]?.name !== 'contractlens') {
      errors.push('bridge/agent-manifest.json networks[0].name must be contractlens.');
    }
    if (bridgeManifest.actions?.version !== 1 || !bridgeManifest.actions?.module) {
      errors.push('bridge/agent-manifest.json must declare actions.version=1 and actions.module.');
    }
  }

  if (rootManifest && wellKnownManifest) {
    if (JSON.stringify(rootManifest) !== JSON.stringify(wellKnownManifest)) {
      errors.push(
        'docs/agent-manifest.json and docs/.well-known/agent-manifest.json must match.'
      );
    }
  }

  if (rootManifest) {
    if (!rootManifest.brand || typeof rootManifest.brand !== 'string') {
      errors.push('agent-manifest.json missing brand string.');
    }
    if (!Array.isArray(rootManifest.networks) || rootManifest.networks.length === 0) {
      errors.push('agent-manifest.json missing non-empty networks array.');
    } else {
      const net = rootManifest.networks[0];
      if (net.name !== 'contractlens' || net.front_man !== 'contractlens_front') {
        errors.push('agent-manifest.json network name/front_man mismatch.');
      }
      if (net.hocon !== './contractlens.network.json') {
        errors.push('agent-manifest.json hocon must point to ./contractlens.network.json.');
      }
    }
    if (rootManifest.peer_policy?.mode !== 'closed') {
      errors.push('agent-manifest.json peer_policy.mode must be "closed".');
    }
    if (
      !Array.isArray(rootManifest.allowed_peers) ||
      !rootManifest.allowed_peers.includes('https://zoupeng-ai.github.io')
    ) {
      errors.push('agent-manifest.json allowed_peers must declare https://zoupeng-ai.github.io.');
    }
    const tools = rootManifest.actions?.agentTools ?? [];
    for (const req of [
      'audit_clause_text',
      'list_risk_rules',
      'generate_redline_template',
    ]) {
      if (!tools.includes(req)) {
        errors.push(`agent-manifest.json actions.agentTools missing ${req}.`);
      }
    }
  }

  if (network) {
    if (!Array.isArray(network.tools) || network.tools.length === 0) {
      errors.push('contractlens.network.json tools array is missing or empty.');
    } else {
      const names = new Set(network.tools.map((t) => t.name));
      if (!names.has('contractlens_front')) {
        errors.push('contractlens.network.json missing contractlens_front.');
      }
      for (const agent of network.tools) {
        if (!agent.name) errors.push('Tool entry missing name.');
        for (const ref of agent.tools ?? []) {
          const isRemote = /^https?:\/\//i.test(ref);
          if (!isRemote && !names.has(ref)) {
            errors.push(`Agent '${agent.name}' references missing tool '${ref}'.`);
          }
        }
      }
    }
  }

  if (links) {
    if (links.version !== 1) errors.push('links.json version must be 1.');
    const peer = links.networks?.contractlens?.agentic_mesh_release;
    if (peer !== 'https://zoupeng-ai.github.io/agentic-mesh/release_coordinator') {
      errors.push('links.json must link contractlens -> agentic_mesh_release.');
    }
  }

  if (agentCard && !agentCard.url?.startsWith('https://zoupeng-ai.github.io/contractlens/')) {
    errors.push('agent-card.json url must point to ContractLens Pages URL.');
  }
  if (nsdeploy && nsdeploy.protocol !== 'nsdeploy-link/v1') {
    errors.push('nsdeploy.json protocol must be nsdeploy-link/v1.');
  }
  if (nsdeployAgent && nsdeployAgent.protocol !== 'nsdeploy-agent-mcp/v1') {
    errors.push('nsdeploy-agent.json protocol must be nsdeploy-agent-mcp/v1.');
  }
  if (agentMcp && agentMcp.network !== 'contractlens') {
    errors.push('agent-mcp.json network must be contractlens.');
  }

  return { ok: errors.length === 0, errors };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = validateOpenAgenticWebBundle();
  if (!result.ok) {
    console.error('Open Agentic Web MVP 0.3 validation failed:');
    for (const e of result.errors) console.error(' -', e);
    process.exit(1);
  }
  console.log('Open Agentic Web MVP Profile 0.3 bundle validation passed (0 errors).');
}
