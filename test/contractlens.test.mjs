import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import {
  BYOK_PROVIDERS,
  DISCLAIMER,
  PEER_AGENT_URL,
  READ_ONLY_ACTIONS,
  RISK_RULES,
  SAMPLE_CONTRACTS,
  analyzeContract,
  buildPeerConsentPreview,
  contactConsentedPeer,
  detectLanguage,
  formatMarkdownReport,
  formatPrintableHtmlReport,
  generateNegotiationEmail,
  generateRedlineTemplate,
  handleBridgeMessage,
  invokeSiteAction,
  isOriginAllowed,
  listRiskRules,
  runByokLlmTurn,
  runDeterministicAgentTurn,
} from '../src/index.mjs';
import { validateOpenAgenticWebBundle } from '../src/validate-oaw.mjs';

const execFileAsync = promisify(execFile);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, '..');
const CLI_PATH = path.join(REPO_ROOT, 'src/cli.mjs');

async function runCli(args) {
  try {
    const res = await execFileAsync(process.execPath, [CLI_PATH, ...args], {
      cwd: REPO_ROOT,
    });
    return { code: 0, stdout: res.stdout, stderr: res.stderr };
  } catch (err) {
    return {
      code: err.code ?? 1,
      stdout: err.stdout ?? '',
      stderr: err.stderr ?? '',
    };
  }
}

test('1. Catalog exposes >=18 bilingual EN/ZH risk rules with complete metadata', () => {
  assert.ok(RISK_RULES.length >= 18);
  const en = listRiskRules('en');
  const zh = listRiskRules('zh');
  assert.equal(en.length, RISK_RULES.length);
  assert.equal(zh.length, RISK_RULES.length);
  for (const r of RISK_RULES) {
    assert.ok(r.id && r.category && ['high', 'medium', 'info'].includes(r.severity));
    assert.ok(r.title.en && r.title.zh);
    assert.ok(r.explanation.en && r.explanation.zh);
    assert.ok(r.redline.en && r.redline.zh);
    assert.ok(r.negotiationEmail.en && r.negotiationEmail.zh);
  }
});

test('2. US Freelance MSA trap flags all major high-risk clauses accurately', () => {
  const res = analyzeContract(SAMPLE_CONTRACTS.us_freelance_msa.text, { lang: 'en' });
  const ids = new Set(res.findings.map((f) => f.id));
  for (const expected of [
    'uncapped_indemnification',
    'unlimited_liability',
    'overbroad_ip_assignment',
    'work_for_hire_before_payment',
    'net60_net90_payment_delay',
    'pay_when_paid',
    'broad_non_compete',
    'broad_non_solicitation',
    'termination_without_notice_or_kill_fee',
    'unlimited_revisions_scope_creep',
    'one_sided_governing_law_injunction',
  ]) {
    assert.ok(ids.has(expected), `Expected rule ${expected} to trigger`);
  }
  assert.equal(res.grade, 'critical');
  assert.equal(res.score, 100);
  assert.equal(res.disclaimer, DISCLAIMER.en);
});

test('3. Chinese Outsourcing Agreement trap auto-detects ZH and flags all traps', () => {
  assert.equal(detectLanguage(SAMPLE_CONTRACTS.cn_outsourcing_trap.text), 'zh');
  const res = analyzeContract(SAMPLE_CONTRACTS.cn_outsourcing_trap.text);
  assert.equal(res.lang, 'zh');
  const ids = new Set(res.findings.map((f) => f.id));
  for (const expected of [
    'uncapped_indemnification',
    'unlimited_liability',
    'overbroad_ip_assignment',
    'work_for_hire_before_payment',
    'net60_net90_payment_delay',
    'pay_when_paid',
    'broad_non_compete',
    'broad_non_solicitation',
    'termination_without_notice_or_kill_fee',
    'unlimited_revisions_scope_creep',
    'one_sided_governing_law_injunction',
    'strict_confidentiality_no_exclusions',
  ]) {
    assert.ok(ids.has(expected), `Expected ZH rule ${expected} to trigger`);
  }
  assert.equal(res.grade, 'critical');
  assert.equal(res.disclaimer, DISCLAIMER.zh);
});

test('4. SaaS Enterprise ToS flags AI training, auto-renewal, unilateral changes, and arbitration/jury waivers', () => {
  const res = analyzeContract(SAMPLE_CONTRACTS.saas_enterprise_tos.text, { lang: 'en' });
  const ids = new Set(res.findings.map((f) => f.id));
  for (const expected of [
    'ai_training_perpetual_license',
    'silent_auto_renewal',
    'unilateral_price_or_terms_change',
    'uncapped_indemnification',
    'unlimited_liability',
    'foreign_arbitration_or_jury_waiver',
    'strict_confidentiality_no_exclusions',
  ]) {
    assert.ok(ids.has(expected), `Expected ToS rule ${expected} to trigger`);
  }
  assert.ok(res.score >= 70);
});

test('5. Clean balanced freelancer agreement triggers ZERO false positives', () => {
  const res = analyzeContract(SAMPLE_CONTRACTS.clean_balanced.text, { lang: 'en' });
  assert.equal(res.findings.length, 0);
  assert.equal(res.score, 0);
  assert.equal(res.grade, 'low');
  assert.deepEqual(res.counts, { high: 0, medium: 0, info: 0, total: 0 });
});

test('6. Exact 1-based line citations remain accurate under LF and CRLF line endings', () => {
  const text = [
    'Line 1: Header',
    'Line 2: Intro',
    'Line 3: Parties agree to Net 90 payment terms.',
    'Line 4: Normal paragraph.',
    'Line 5: Provider gets a perpetual irrevocable license to train AI models on user content.',
  ].join('\r\n');
  const res = analyzeContract(text, { lang: 'en' });
  const net90 = res.findings.find((f) => f.id === 'net60_net90_payment_delay');
  const ai = res.findings.find((f) => f.id === 'ai_training_perpetual_license');
  assert.equal(net90?.matchedLine, 3);
  assert.equal(ai?.matchedLine, 5);
  assert.ok(net90.excerpt.includes('Net 90'));
  assert.ok(ai.excerpt.includes('train AI'));
});

test('7. Structural rule missing_liability_cap fires only when cap is absent', () => {
  const noCap = analyzeContract('Contractor is liable for damages arising from services.', { lang: 'en' });
  assert.ok(noCap.findings.some((f) => f.id === 'missing_liability_cap'));

  const withCap = analyzeContract(
    'Contractor is liable for damages, provided aggregate liability shall not exceed fees paid.',
    { lang: 'en' }
  );
  assert.equal(withCap.findings.some((f) => f.id === 'missing_liability_cap'), false);
});

test('8. Structural rule missing_late_fee_or_kill_fee fires when payment lacks late/kill protection', () => {
  const unprotected = analyzeContract('Client pays milestone payment invoices within 15 days.', { lang: 'en' });
  assert.ok(unprotected.findings.some((f) => f.id === 'missing_late_fee_or_kill_fee'));

  const protectedDoc = analyzeContract(
    'Client pays milestone payment invoices within 15 days. Overdue invoices incur a 1.5% late fee and early cancellation includes a 25% kill fee.',
    { lang: 'en' }
  );
  assert.equal(protectedDoc.findings.some((f) => f.id === 'missing_late_fee_or_kill_fee'), false);
});

test('9. Empty input returns clean 0-score result and non-string input throws TypeError', () => {
  const empty = analyzeContract('   \n  ');
  assert.equal(empty.score, 0);
  assert.equal(empty.findings.length, 0);
  assert.throws(() => analyzeContract(null), TypeError);
  assert.throws(() => analyzeContract(123), TypeError);
});

test('10. generateRedlineTemplate produces EN and ZH templates and returns null for unknown IDs', () => {
  const en = generateRedlineTemplate('overbroad_ip_assignment', 'en');
  const zh = generateRedlineTemplate('overbroad_ip_assignment', 'zh');
  assert.ok(en?.redline.includes('Background IP'));
  assert.ok(zh?.redline.includes('背景知识产权'));
  assert.equal(en?.disclaimer, DISCLAIMER.en);
  assert.equal(zh?.disclaimer, DISCLAIMER.zh);
  assert.equal(generateRedlineTemplate('does_not_exist', 'en'), null);
});

test('11. Negotiation email generator adapts to EN/ZH and clean vs risky audits', () => {
  const riskyEn = analyzeContract(SAMPLE_CONTRACTS.us_freelance_msa.text, { lang: 'en' });
  const emailEn = generateNegotiationEmail(riskyEn, 'en');
  assert.ok(emailEn.includes('Line '));
  assert.ok(emailEn.includes('Hi [Client Name]'));

  const riskyZh = analyzeContract(SAMPLE_CONTRACTS.cn_outsourcing_trap.text, { lang: 'zh' });
  const emailZh = generateNegotiationEmail(riskyZh, 'zh');
  assert.ok(emailZh.includes('甲方联系人'));
  assert.ok(emailZh.includes('行）'));

  const clean = analyzeContract(SAMPLE_CONTRACTS.clean_balanced.text, { lang: 'en' });
  assert.ok(generateNegotiationEmail(clean, 'en').includes('no major red flags'));
});

test('12. Markdown and Printable HTML reports include disclaimer and escape HTML safely', () => {
  const xssContract =
    'Client pays Net 90 days <script>alert("xss")</script> for invoice deliverables.';
  const audit = analyzeContract(xssContract, { lang: 'en' });
  const md = formatMarkdownReport(audit, 'en');
  const html = formatPrintableHtmlReport(audit, 'en');
  assert.ok(md.includes('# ContractLens Contract Risk Audit Report'));
  assert.ok(md.includes(DISCLAIMER.en));
  assert.ok(html.includes('<!doctype html>'));
  assert.ok(!html.includes('<script>alert("xss")</script>'));
  assert.ok(html.includes('&lt;script&gt;'));
});

test('13. CLI audits a local file with --json and --fail-on high exit codes', async () => {
  const tmp = mkdtempSync(path.join(os.tmpdir(), 'contractlens-cli-'));
  try {
    const riskyPath = path.join(tmp, 'risky.md');
    const cleanPath = path.join(tmp, 'clean.md');
    writeFileSync(riskyPath, SAMPLE_CONTRACTS.us_freelance_msa.text, 'utf8');
    writeFileSync(cleanPath, SAMPLE_CONTRACTS.clean_balanced.text, 'utf8');

    const r1 = await runCli(['audit', riskyPath, '--json', '--fail-on', 'high']);
    assert.equal(r1.code, 2);
    const parsed1 = JSON.parse(r1.stdout);
    assert.equal(parsed1.grade, 'critical');
    assert.ok(parsed1.counts.high >= 8);

    const r2 = await runCli(['audit', cleanPath, '--json', '--fail-on', 'medium']);
    assert.equal(r2.code, 0);
    const parsed2 = JSON.parse(r2.stdout);
    assert.equal(parsed2.score, 0);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('14. CLI supports Chinese --md output, rules listing, and sample subcommand', async () => {
  const sampleZh = await runCli(['sample', 'cn_outsourcing_trap', '--lang', 'zh', '--md']);
  assert.equal(sampleZh.code, 0);
  assert.ok(sampleZh.stdout.includes('# ContractLens 合同风险审计报告'));

  const rules = await runCli(['rules', '--lang', 'en', '--json']);
  assert.equal(rules.code, 0);
  const parsed = JSON.parse(rules.stdout);
  assert.ok(parsed.count >= 18);
});

test('15. CLI fails cleanly (exit 1) on missing file or unknown flag', async () => {
  const missing = await runCli(['audit', '/nonexistent/path/contract.txt']);
  assert.equal(missing.code, 1);
  assert.ok(missing.stderr.includes('Failed to read'));

  const badFlag = await runCli(['audit', 'foo.txt', '--bogus']);
  assert.equal(badFlag.code, 1);
  assert.ok(badFlag.stderr.includes('Unknown flag'));
});

test('16. Site actions expose strictly read-only tools and reject unknown or oversized inputs', () => {
  assert.deepEqual(READ_ONLY_ACTIONS, [
    'audit_clause_text',
    'list_risk_rules',
    'generate_redline_template',
  ]);
  const res = invokeSiteAction('audit_clause_text', {
    text: 'Client pays within Net 90 days of invoice.',
    lang: 'en',
  });
  assert.ok(res.findings.some((f) => f.id === 'net60_net90_payment_delay'));
  assert.throws(() => invokeSiteAction('delete_everything', {}), /not permitted/i);
  assert.throws(() => invokeSiteAction('toString', {}), /not permitted/i);
  assert.throws(
    () => invokeSiteAction('audit_clause_text', { text: 'a'.repeat(200_001) }),
    RangeError
  );
});

test('17. Read-only Action Bridge enforces origin allowlist and read-only action whitelist', () => {
  assert.equal(isOriginAllowed('https://zoupeng-ai.github.io'), true);
  assert.equal(isOriginAllowed('http://localhost:3000'), true);
  assert.equal(isOriginAllowed('https://evil.example'), false);
  assert.equal(isOriginAllowed('null'), false);

  const pong = handleBridgeMessage(
    { type: 'nsdeploy-action-ping' },
    'https://zoupeng-ai.github.io'
  );
  assert.equal(pong.type, 'nsdeploy-action-pong');
  assert.equal(pong.readOnlyOnly, true);
  assert.deepEqual(pong.sharedActions, [...READ_ONLY_ACTIONS]);

  const okCall = handleBridgeMessage(
    {
      type: 'nsdeploy-action-call',
      requestId: 'req-1',
      action: 'list_risk_rules',
      params: { lang: 'en' },
    },
    'https://zoupeng-ai.github.io'
  );
  assert.equal(okCall.ok, true);
  assert.ok(okCall.result.count >= 18);

  const badOrigin = handleBridgeMessage(
    {
      type: 'nsdeploy-action-call',
      requestId: 'req-2',
      action: 'list_risk_rules',
    },
    'https://evil.example'
  );
  assert.equal(badOrigin.ok, false);
  assert.equal(badOrigin.error, 'ORIGIN_NOT_ALLOWED');

  const badAction = handleBridgeMessage(
    {
      type: 'nsdeploy-action-call',
      requestId: 'req-3',
      action: 'record_release_decision',
    },
    'https://zoupeng-ai.github.io'
  );
  assert.equal(badAction.ok, false);
  assert.equal(badAction.error, 'ACTION_NOT_PERMITTED');
});

test('18. Zero-key deterministic runtime handles audit, rules, redline, and peer consent boundary', () => {
  const auditTurn = runDeterministicAgentTurn({
    prompt: 'Audit this contract',
    contractText: SAMPLE_CONTRACTS.us_freelance_msa.text,
    lang: 'en',
  });
  assert.equal(auditTurn.mode, 'deterministic');
  assert.equal(auditTurn.needsPeerConsent, false);
  assert.ok(auditTurn.reply.includes('100/100'));

  const ruleTurn = runDeterministicAgentTurn({
    prompt: 'Show redline for overbroad_ip_assignment',
    lang: 'en',
  });
  assert.ok(ruleTurn.reply.includes('Background IP'));

  const peerTurn = runDeterministicAgentTurn({
    prompt: 'Check SPDX license compatibility via AgenticMesh peer ' + 'x'.repeat(200),
    contractText: 'CONFIDENTIAL SECRET CONTRACT',
    lang: 'en',
  });
  assert.equal(peerTurn.needsPeerConsent, true);
  assert.equal(peerTurn.consent.peerUrl, PEER_AGENT_URL);
  assert.ok(peerTurn.consent.preview.length <= 140);
  assert.deepEqual(peerTurn.consent.slyDataShared, []);
  assert.equal(peerTurn.consent.preview.includes('CONFIDENTIAL'), false);
});

test('19. contactConsentedPeer fails closed without approval and verifies peer manifest when approved', async () => {
  await assert.rejects(
    () => contactConsentedPeer({ consentApproved: false, query: 'check license' }),
    /PEER_CONSENT_REQUIRED/
  );
  const mockFetch = async () => ({
    ok: true,
    json: async () => ({
      brand: 'AgenticMesh Release Readiness Assistant',
      networks: [{ name: 'release_coordinator', front_man: 'release_coordinator_front' }],
    }),
  });
  const res = await contactConsentedPeer({
    consentApproved: true,
    query: 'check SPDX license',
    fetchImpl: mockFetch,
  });
  assert.equal(res.ok, true);
  assert.equal(res.networks[0].name, 'release_coordinator');
  assert.deepEqual(res.slyDataShared, []);
});

test('20. Optional BYOK runtime enforces privacy acknowledgment and supports OpenAI/Anthropic/Gemini/OpenRouter/Ollama', async () => {
  assert.deepEqual(Object.keys(BYOK_PROVIDERS).sort(), [
    'anthropic',
    'gemini',
    'ollama',
    'openai',
    'openrouter',
  ]);
  await assert.rejects(
    () =>
      runByokLlmTurn({
        providerId: 'openai',
        apiKey: 'sk-test',
        privacyAck: false,
        prompt: 'Explain risks',
        auditSummary: 'Score 80/100',
      }),
    /BYOK_PRIVACY_ACK_REQUIRED/
  );
  await assert.rejects(
    () =>
      runByokLlmTurn({
        providerId: 'openai',
        apiKey: '',
        privacyAck: true,
        prompt: 'Explain risks',
        auditSummary: 'Score 80/100',
      }),
    /BYOK_API_KEY_REQUIRED/
  );
  const okOpenAI = await runByokLlmTurn({
    providerId: 'openai',
    apiKey: 'sk-test-local-only',
    privacyAck: true,
    prompt: 'Summarize top 2 risks',
    auditSummary: 'Score 100/100',
    fetchImpl: async () => ({
      ok: true,
      json: async () => ({ choices: [{ message: { content: 'Top 2 risks: IP & Liability.' } }] }),
    }),
  });
  assert.equal(okOpenAI.provider, 'openai');
  assert.ok(okOpenAI.reply.includes('Top 2 risks'));

  const okOllama = await runByokLlmTurn({
    providerId: 'ollama',
    privacyAck: false,
    prompt: 'Summarize',
    auditSummary: 'Score 50/100',
    fetchImpl: async () => ({
      ok: true,
      json: async () => ({ message: { content: 'Local Ollama reply.' } }),
    }),
  });
  assert.equal(okOllama.provider, 'ollama');
  assert.equal(okOllama.reply, 'Local Ollama reply.');
});

test('21. docs/index.html uses zero external CDNs for scripts and stylesheets', () => {
  const html = readFileSync(path.join(REPO_ROOT, 'docs/index.html'), 'utf8');
  assert.equal(/<script[^>]+src=["']https?:\/\//i.test(html), false);
  assert.equal(/<link[^>]+href=["']https?:\/\//i.test(html), false);
});

test('22. Open Agentic Web MVP Profile 0.3 static bundle validates with 0 errors', () => {
  const result = validateOpenAgenticWebBundle(path.join(REPO_ROOT, 'docs'));
  assert.deepEqual(result, { ok: true, errors: [] });
});

test('23. buildPeerConsentPreview clamps preview to 140 chars and strips newlines', () => {
  const p = buildPeerConsentPreview('Line1\nLine2   ' + 'a'.repeat(200));
  assert.equal(p.preview.length, 140);
  assert.equal(p.preview.includes('\n'), false);
  assert.deepEqual(p.slyDataShared, []);
});

import {
  AGENTICMESH_PEER,
  createPeerConsentGate,
  invokeAgenticMeshBridge,
  resolvePeerConsentGate,
  validateBridgeResponseEnvelope,
} from '../docs/js/federation-bridge.mjs';

test('24. Cross-origin federation consent gate enforces explicit approval and prevents double transitions', async () => {
  const gate = createPeerConsentGate({
    destinationOrigin: AGENTICMESH_PEER.siteUrl,
    peerName: AGENTICMESH_PEER.name,
    action: 'validate_manifest_spec',
    payloadPreview: 'Validate ContractLens manifest & network',
  });
  assert.equal(gate.status, 'pending');
  assert.deepEqual(gate.slyDataShared, []);

  await assert.rejects(
    () => invokeAgenticMeshBridge({ consentGate: gate, action: 'validate_manifest_spec', params: {} }),
    /EXPLICIT_VISITOR_CONSENT_REQUIRED/
  );

  const declined = resolvePeerConsentGate(gate, 'decline');
  assert.equal(declined.status, 'declined');
  assert.throws(() => resolvePeerConsentGate(declined, 'approve'), /CONSENT_GATE_NOT_PENDING/);
});

test('25. Cross-origin bridge response envelope validator rejects untrusted origins, malformed payloads, and mismatched requestIds', () => {
  assert.equal(
    validateBridgeResponseEnvelope(
      { type: 'nsdeploy-action-result', requestId: 'cl-1', ok: true },
      'https://zoupeng-ai.github.io',
      'https://spoofed.example',
      'cl-1'
    ).reason,
    'UNTRUSTED_RESPONSE_ORIGIN'
  );
  assert.equal(
    validateBridgeResponseEnvelope(
      { type: 'wrong-type', requestId: 'cl-1', ok: true },
      'https://zoupeng-ai.github.io',
      'https://zoupeng-ai.github.io',
      'cl-1'
    ).reason,
    'MALFORMED_RESULT_ENVELOPE'
  );
  assert.equal(
    validateBridgeResponseEnvelope(
      { type: 'nsdeploy-action-result', requestId: 'cl-other', ok: true },
      'https://zoupeng-ai.github.io',
      'https://zoupeng-ai.github.io',
      'cl-1'
    ).reason,
    'REQUEST_ID_MISMATCH'
  );
  assert.equal(
    validateBridgeResponseEnvelope(
      { type: 'nsdeploy-action-result', requestId: 'cl-1', ok: true, result: { score: 100 } },
      'https://zoupeng-ai.github.io',
      'https://zoupeng-ai.github.io',
      'cl-1'
    ).valid,
    true
  );
});

test('26. Approved invokeAgenticMeshBridge handles offline/Node fallback cleanly and preserves zero sly_data', async () => {
  const gate = resolvePeerConsentGate(
    createPeerConsentGate({
      destinationOrigin: AGENTICMESH_PEER.siteUrl,
      peerName: AGENTICMESH_PEER.name,
      action: 'validate_manifest_spec',
      payloadPreview: 'Validate ContractLens manifest',
    }),
    'approve'
  );
  const manifest = JSON.parse(readFileSync(path.join(REPO_ROOT, 'docs/agent-manifest.json'), 'utf8'));
  const network = JSON.parse(readFileSync(path.join(REPO_ROOT, 'docs/contractlens.network.json'), 'utf8'));
  const res = await invokeAgenticMeshBridge({
    consentGate: gate,
    action: 'validate_manifest_spec',
    params: { manifest, network },
  });
  assert.equal(res.transport, 'offline-fallback');
  assert.equal(res.result.valid, true);
  assert.equal(res.result.frontMan, 'contractlens_front');
  assert.equal(res.result.score, 100);
});

import { registerActions as registerContractLensBridgeActions } from '../docs/bridge/bridge-actions.js';

test('27. bridge/bridge-actions.js registers public read-only actions with callerOrigins ["*"] and executes deterministically', () => {
  const registered = [];
  registerContractLensBridgeActions({ register: (def) => registered.push(def) });
  assert.deepEqual(
    registered.map((d) => d.name),
    ['list_risk_rules', 'generate_redline_template', 'audit_clause_text']
  );
  for (const def of registered) {
    assert.equal(def.effect, 'read');
    assert.equal(def.availability, 'bridge');
    assert.deepEqual(def.callerOrigins, ['*']);
  }
  const rulesRes = registered[0].execute({ lang: 'en' });
  assert.ok(rulesRes.count >= 18);
  const redlineRes = registered[1].execute({ ruleId: 'overbroad_ip_assignment', lang: 'en' });
  assert.ok(redlineRes.redline.includes('Background IP'));
  const auditRes = registered[2].execute({
    text: 'Client shall pay invoices within Net 90 days.',
    lang: 'en',
  });
  assert.ok(auditRes.findings.some((f) => f.id === 'net60_net90_payment_delay'));
});

test('28. contractlens.network.json declares explicit honest limits in grounding_rules', () => {
  const net = JSON.parse(readFileSync(path.join(REPO_ROOT, 'docs/contractlens.network.json'), 'utf8'));
  const rules = net.commondefs?.replacement_strings?.grounding_rules ?? '';
  assert.match(rules, /\bcannot\b/i);
  assert.match(rules, /\bdoes not\b/i);
});

test('29. bridge/action-bridge.html loads runtime/action-bridge.js and completes nsdeploy-actions-v1 handshake', async () => {
  const { registerHooks } = await import('node:module');
  const { pathToFileURL } = await import('node:url');
  const { ActionRegistry } = await import('../docs/runtime/actions.js');
  const { serveActionBridge } = await import('../docs/runtime/action-transport.js');

  const html = readFileSync(path.join(REPO_ROOT, 'docs/bridge/action-bridge.html'), 'utf8');
  assert.match(html, /<script\s+type="module"\s+src="\.\.\/runtime\/action-bridge\.js"><\/script>/);

  const bridgeEntry = readFileSync(path.join(REPO_ROOT, 'docs/runtime/action-bridge.js'), 'utf8');
  assert.match(bridgeEntry, /serveActionBridge/);

  const manifestRaw = readFileSync(path.join(REPO_ROOT, 'docs/bridge/agent-manifest.json'), 'utf8');
  const manifest = JSON.parse(manifestRaw);

  const registry = new ActionRegistry();
  const scope = { base: 'https://zoupeng-ai.github.io/contractlens/bridge', network: manifest.networks[0].name };
  registerContractLensBridgeActions({ register: (def) => registry.register(scope, def) });
  assert.deepEqual(
    [...registry.entries.values()].map((e) => e.name),
    ['list_risk_rules', 'generate_redline_template', 'audit_clause_text']
  );

  const docsRoot = path.join(REPO_ROOT, 'docs');
  const urlPrefix = 'https://zoupeng-ai.github.io/contractlens/';
  const hooks =
    typeof registerHooks === 'function'
      ? registerHooks({
          resolve(specifier, context, nextResolve) {
            if (specifier.startsWith(urlPrefix)) {
              const rel = specifier.slice(urlPrefix.length);
              return { url: pathToFileURL(path.join(docsRoot, rel)).href, shortCircuit: true };
            }
            return nextResolve(specifier, context);
          },
        })
      : null;

  const listeners = new Map();
  const readyMessages = [];
  const mockParent = {
    postMessage(msg, targetOrigin) {
      readyMessages.push({ msg, targetOrigin });
    },
  };
  const mockWindow = {
    opener: null,
    parent: mockParent,
    top: mockParent,
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    removeEventListener(type, fn) {
      const list = listeners.get(type);
      if (!list) return;
      const idx = list.indexOf(fn);
      if (idx >= 0) list.splice(idx, 1);
    },
  };

  const prevWindow = globalThis.window;
  const prevLocation = globalThis.location;
  const prevFetch = globalThis.fetch;
  const prevDocument = globalThis.document;
  const channel = new MessageChannel();

  try {
    globalThis.window = mockWindow;
    globalThis.location = new URL(`${urlPrefix}bridge/action-bridge.html`);
    globalThis.document = { body: { append() {}, textContent: '' } };
    globalThis.fetch = async (url) => {
      assert.equal(String(url), `${urlPrefix}bridge/agent-manifest.json`);
      const body = hooks ? manifestRaw : JSON.stringify({ networks: manifest.networks, actions: { version: 1 } });
      return { ok: true, status: 200, json: async () => JSON.parse(body) };
    };

    await serveActionBridge();
    assert.ok(readyMessages.length >= 1);
    assert.deepEqual(readyMessages[0].msg, { protocol: 'nsdeploy-actions-v1', type: 'ready' });
    assert.equal(readyMessages[0].targetOrigin, '*');

    for (const fn of listeners.get('message') || []) {
      fn({
        source: mockParent,
        origin: 'https://rayo-caller.example',
        data: { protocol: 'nsdeploy-actions-v1', type: 'connect' },
        ports: [channel.port2],
      });
    }

    const callBridge = (payload) =>
      new Promise((resolve, reject) => {
        const onMsg = ({ data }) => {
          if (data?.id !== payload.id) return;
          channel.port1.removeEventListener('message', onMsg);
          resolve(data);
        };
        channel.port1.addEventListener('message', onMsg);
        channel.port1.start();
        channel.port1.postMessage(payload);
        setTimeout(() => reject(new Error('bridge port timeout')), 2000).unref();
      });

    const catalogRes = await callBridge({ id: 1, type: 'catalog' });
    assert.equal(catalogRes.ok, true);
    if (hooks) {
      assert.deepEqual(
        catalogRes.value.map((a) => a.name),
        ['list_risk_rules', 'generate_redline_template', 'audit_clause_text']
      );
      const execRes = await callBridge({
        id: 2,
        type: 'execute',
        name: 'audit_clause_text',
        args: { text: 'Client shall pay invoices within Net 90 days.', lang: 'en' },
        requestId: 'req-cl-bridge-1',
        slyData: {},
      });
      assert.equal(execRes.ok, true);
      assert.ok(execRes.value.findings.some((f) => f.id === 'net60_net90_payment_delay'));
    }
  } finally {
    for (const fn of listeners.get('pagehide') || []) fn();
    channel.port1.close();
    channel.port2.close();
    hooks?.deregister();
    globalThis.window = prevWindow;
    globalThis.location = prevLocation;
    globalThis.fetch = prevFetch;
    globalThis.document = prevDocument;
  }
});
