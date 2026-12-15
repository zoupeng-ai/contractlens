/**
 * ContractLens Browser-Native Open Agentic Web Runtime.
 *
 * Modes:
 *  1. Zero-Key Deterministic Local Agent (default): runs 100% offline in the browser,
 *     coordinating contractlens_front + redline_specialist + local website_* actions.
 *  2. Consent-Gated Peer Coordination: prepares a concise <=140-char sanitized preview
 *     before contacting https://zoupeng-ai.github.io/agentic-mesh/release_coordinator.
 *  3. Optional BYOK LLM Mode (OpenAI / Anthropic / Gemini / OpenRouter / Ollama):
 *     API key lives strictly in browser memory or sessionStorage (host pays $0),
 *     and requires explicit user privacy acknowledgment before sending any text externally.
 */

import {
  DISCLAIMER,
  generateNegotiationEmail,
} from './analyzer.mjs';
import { invokeSiteAction } from './site-actions.mjs';

export const PEER_AGENT_URL =
  'https://zoupeng-ai.github.io/agentic-mesh/release_coordinator';
export const PEER_AGENT_MANIFEST_URL =
  'https://zoupeng-ai.github.io/agentic-mesh/agent-manifest.json';

export const BYOK_PROVIDERS = Object.freeze({
  openai: {
    id: 'openai',
    label: 'OpenAI',
    endpoint: 'https://api.openai.com/v1/chat/completions',
    defaultModel: 'gpt-4o-mini',
    requiresKey: true,
    external: true,
  },
  anthropic: {
    id: 'anthropic',
    label: 'Anthropic Claude',
    endpoint: 'https://api.anthropic.com/v1/messages',
    defaultModel: 'claude-3-5-haiku-latest',
    requiresKey: true,
    external: true,
  },
  gemini: {
    id: 'gemini',
    label: 'Google Gemini',
    endpoint: 'https://generativelanguage.googleapis.com/v1beta/models',
    defaultModel: 'gemini-2.0-flash',
    requiresKey: true,
    external: true,
  },
  openrouter: {
    id: 'openrouter',
    label: 'OpenRouter',
    endpoint: 'https://openrouter.ai/api/v1/chat/completions',
    defaultModel: 'openai/gpt-4o-mini',
    requiresKey: true,
    external: true,
  },
  ollama: {
    id: 'ollama',
    label: 'Ollama (Localhost)',
    endpoint: 'http://127.0.0.1:11434/api/chat',
    defaultModel: 'llama3.2',
    requiresKey: false,
    external: false,
  },
});

export function buildPeerConsentPreview(query) {
  const cleaned = String(query ?? '')
    .replace(/\s+/g, ' ')
    .trim();
  const sanitized = cleaned.slice(0, 140);
  return {
    peerUrl: PEER_AGENT_URL,
    peerOrigin: 'https://zoupeng-ai.github.io',
    preview: sanitized,
    slyDataShared: [],
    note: 'Only this short sanitized query (<=140 chars) is shown to the peer site. Private contract text and API keys are never transmitted.',
  };
}

/**
 * Execute one deterministic zero-key agent turn locally.
 */
export function runDeterministicAgentTurn({
  prompt,
  contractText = '',
  lang = 'en',
}) {
  const q = String(prompt ?? '').trim();
  const lower = q.toLowerCase();
  const locale = lang === 'zh' ? 'zh' : 'en';
  const trace = [];

  // Peer delegation check (requires explicit consent card before any network call)
  if (
    /\b(peer|agentic-?mesh|spdx|license\s+audit|cve|supply[- ]chain|release\s+readiness)\b|开源许可|供应链|协作站点/iu.test(
      q
    )
  ) {
    const consent = buildPeerConsentPreview(q);
    trace.push({
      agent: 'contractlens_front',
      action: 'request_peer_consent',
      target: PEER_AGENT_URL,
    });
    return {
      mode: 'deterministic',
      needsPeerConsent: true,
      consent,
      trace,
      reply:
        locale === 'zh'
          ? `检测到您请求调用协作智能体站点 **AgenticMesh Release Coordinator**（${PEER_AGENT_URL}）执行开源许可/供应链检查。按 Open Agentic Web MVP 0.3 隐私边界规范，请先在下方确认授权卡片；您的私有合同正文不会被发送给外部站点。`
          : `This request involves delegating to peer agentic site **AgenticMesh Release Coordinator** (${PEER_AGENT_URL}) for open-source license / supply-chain checks. Per Open Agentic Web MVP Profile 0.3, please confirm the consent card below before any peer request is sent. Your private contract text is never transmitted.`,
    };
  }

  // List rules intent
  if (
    /\b(list|all|what)\b.{0,25}\b(rules?|checks?|traps?)\b|规则列表|支持哪些规则/iu.test(
      q
    )
  ) {
    const listed = invokeSiteAction('list_risk_rules', { lang: locale });
    trace.push({
      agent: 'contractlens_front',
      tool: 'website_list_risk_rules',
      count: listed.count,
    });
    const summary = listed.rules
      .map(
        (r, i) =>
          `${i + 1}. [${r.severity.toUpperCase()}] ${r.title} (\`${r.id}\`)`
      )
      .join('\n');
    return {
      mode: 'deterministic',
      needsPeerConsent: false,
      trace,
      data: listed,
      reply:
        locale === 'zh'
          ? `ContractLens 当前内置 **${listed.count} 条确定性双语合同风控规则**：\n\n${summary}\n\n${DISCLAIMER.zh}`
          : `ContractLens includes **${listed.count} deterministic bilingual risk rules**:\n\n${summary}\n\n${DISCLAIMER.en}`,
    };
  }

  // Specific redline intent
  const ruleMatch = q.match(
    /\b(uncapped_indemnification|unlimited_liability|overbroad_ip_assignment|work_for_hire_before_payment|ai_training_perpetual_license|broad_non_compete|net60_net90_payment_delay|pay_when_paid|termination_without_notice_or_kill_fee|unilateral_price_or_terms_change|silent_auto_renewal|foreign_arbitration_or_jury_waiver|one_sided_governing_law_injunction|unlimited_revisions_scope_creep|broad_non_solicitation|strict_confidentiality_no_exclusions|missing_liability_cap|missing_late_fee_or_kill_fee)\b/i
  );
  if (ruleMatch) {
    const ruleId = ruleMatch[1].toLowerCase();
    const tpl = invokeSiteAction('generate_redline_template', {
      ruleId,
      lang: locale,
    });
    trace.push({
      agent: 'contractlens_front',
      delegatedTo: 'redline_specialist',
      tool: 'website_generate_redline_template',
      ruleId,
    });
    return {
      mode: 'deterministic',
      needsPeerConsent: false,
      trace,
      data: tpl,
      reply:
        locale === 'zh'
          ? `**Redline Specialist · ${tpl.title}**\n\n**建议替换条款**：\n> ${tpl.redline}\n\n**礼貌沟通话术**：\n> ${tpl.negotiationEmail}\n\n${tpl.disclaimer}`
          : `**Redline Specialist · ${tpl.title}**\n\n**Suggested Replacement Clause**:\n> ${tpl.redline}\n\n**Polite Negotiation Counter-Message**:\n> ${tpl.negotiationEmail}\n\n${tpl.disclaimer}`,
    };
  }

  // Default: audit active contract or pasted text
  const targetText =
    contractText && contractText.trim().length >= 20 ? contractText : q;
  if (!targetText || targetText.length < 10) {
    return {
      mode: 'deterministic',
      needsPeerConsent: false,
      trace: [{ agent: 'contractlens_front', action: 'prompt_for_contract' }],
      reply:
        locale === 'zh'
          ? '请先在左侧粘贴合同/服务条款文本（或点击顶部示例合同），再提问即可获得逐行风险评分与修订建议。'
          : 'Paste a contract or Terms of Service in the editor (or load one of the 1-click sample contracts), then ask me to audit clauses or draft redlines.',
    };
  }

  const audit = invokeSiteAction('audit_clause_text', {
    text: targetText,
    lang: locale,
  });
  trace.push({
    agent: 'contractlens_front',
    tool: 'website_audit_clause_text',
    score: audit.score,
    findings: audit.counts.total,
  });

  if (/\b(email|redline|counter|negotiat)\b|邮件|修改建议|谈判|话术/iu.test(lower)) {
    const email = generateNegotiationEmail(audit, locale);
    trace.push({
      agent: 'redline_specialist',
      tool: 'website_generate_redline_template',
      priorityFindings: audit.counts.high + audit.counts.medium,
    });
    return {
      mode: 'deterministic',
      needsPeerConsent: false,
      trace,
      data: audit,
      reply:
        locale === 'zh'
          ? `**Redline Specialist 谈判邮件草稿（综合风险 ${audit.score}/100）**：\n\n${email}\n\n${audit.disclaimer}`
          : `**Redline Specialist Negotiation Email (Risk Score ${audit.score}/100)**:\n\n${email}\n\n${audit.disclaimer}`,
    };
  }

  const topFindings = audit.findings
    .slice(0, 6)
    .map(
      (f, idx) =>
        `${idx + 1}. [${f.severity.toUpperCase()}] ${f.title} (${locale === 'zh' ? `第 ${f.matchedLine} 行` : `Line ${f.matchedLine}`}) — \`${f.id}\``
    )
    .join('\n');

  return {
    mode: 'deterministic',
    needsPeerConsent: false,
    trace,
    data: audit,
    reply:
      audit.findings.length === 0
        ? locale === 'zh'
          ? `本地确定性审计完成：风险评分 **0/100（低风险）**，在 ${audit.stats.rulesEvaluated} 条规则中未检测到高危或中危合同陷阱。\n\n${audit.disclaimer}`
          : `Local deterministic audit complete: Risk Score **0/100 (LOW)** across ${audit.stats.rulesEvaluated} rules. No high- or medium-severity contract traps detected.\n\n${audit.disclaimer}`
        : locale === 'zh'
          ? `本地确定性审计完成：风险评分 **${audit.score}/100（${audit.grade.toUpperCase()}）**，命中高危 ${audit.counts.high} 项、中危 ${audit.counts.medium} 项、提示 ${audit.counts.info} 项：\n\n${topFindings}\n\n可继续输入任意规则 ID（如 \`overbroad_ip_assignment\`）或输入“生成谈判邮件”获取定制修订条款。\n\n${audit.disclaimer}`
          : `Local deterministic audit complete: Risk Score **${audit.score}/100 (${audit.grade.toUpperCase()})** — ${audit.counts.high} High, ${audit.counts.medium} Medium, ${audit.counts.info} Info:\n\n${topFindings}\n\nAsk for any rule ID (e.g., \`overbroad_ip_assignment\`) or "draft negotiation email" for tailored counter-clauses.\n\n${audit.disclaimer}`,
  };
}

/**
 * Contact declared peer site manifest after explicit user consent.
 */
export async function contactConsentedPeer({
  consentApproved,
  query,
  fetchImpl = globalThis.fetch,
}) {
  if (consentApproved !== true) {
    throw new Error('PEER_CONSENT_REQUIRED');
  }
  const preview = buildPeerConsentPreview(query);
  const res = await fetchImpl(PEER_AGENT_MANIFEST_URL, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error(`Peer manifest fetch failed (HTTP ${res.status}).`);
  }
  const manifest = await res.json();
  return {
    ok: true,
    peerBrand: manifest.brand ?? 'AgenticMesh',
    peerUrl: PEER_AGENT_URL,
    manifestUrl: PEER_AGENT_MANIFEST_URL,
    networks: (manifest.networks ?? []).map((n) => ({
      name: n.name,
      front_man: n.front_man,
      description: n.description,
    })),
    sentPreview: preview.preview,
    slyDataShared: [],
  };
}

/**
 * Optional BYOK LLM call. Enforces explicit privacyAck before transmitting
 * any text to an external API endpoint; keys stay strictly in caller memory/sessionStorage.
 */
export async function runByokLlmTurn({
  providerId,
  apiKey = '',
  model,
  endpointOverride,
  privacyAck,
  prompt,
  auditSummary,
  lang = 'en',
  fetchImpl = globalThis.fetch,
}) {
  const provider = BYOK_PROVIDERS[providerId];
  if (!provider) {
    throw new Error(`Unsupported BYOK provider: ${String(providerId)}`);
  }
  if (provider.external && privacyAck !== true) {
    throw new Error('BYOK_PRIVACY_ACK_REQUIRED');
  }
  if (provider.requiresKey && (!apiKey || !String(apiKey).trim())) {
    throw new Error('BYOK_API_KEY_REQUIRED');
  }

  const chosenModel = (model && String(model).trim()) || provider.defaultModel;
  const systemPrompt =
    lang === 'zh'
      ? `你是 ContractLens 合同风控助手（非执业律师）。仅基于以下本地确定性审计结果回答用户问题，绝不编造不存在的条款或行号，并在结尾保留非法律意见免责声明。\n\n本地审计摘要：\n${auditSummary}`
      : `You are ContractLens, a contract risk review assistant (not a licensed attorney). Base your guidance strictly on the deterministic local audit below, never fabricate clauses or line numbers, and preserve the non-legal-advice disclaimer.\n\nLocal Audit Summary:\n${auditSummary}`;

  if (providerId === 'openai' || providerId === 'openrouter') {
    const url = endpointOverride || provider.endpoint;
    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey.trim()}`,
    };
    if (providerId === 'openrouter') {
      headers['HTTP-Referer'] = 'https://zoupeng-ai.github.io/contractlens/';
      headers['X-Title'] = 'ContractLens';
    }
    const res = await fetchImpl(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: chosenModel,
        temperature: 0.2,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt },
        ],
      }),
    });
    if (!res.ok) throw new Error(`${provider.label} HTTP ${res.status}`);
    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content;
    if (!content) throw new Error(`${provider.label} returned empty content.`);
    return { provider: providerId, model: chosenModel, reply: content };
  }

  if (providerId === 'anthropic') {
    const url = endpointOverride || provider.endpoint;
    const res = await fetchImpl(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey.trim(),
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: chosenModel,
        max_tokens: 1024,
        system: systemPrompt,
        messages: [{ role: 'user', content: prompt }],
      }),
    });
    if (!res.ok) throw new Error(`Anthropic HTTP ${res.status}`);
    const data = await res.json();
    const content = data?.content?.map((c) => c.text ?? '').join('\n').trim();
    if (!content) throw new Error('Anthropic returned empty content.');
    return { provider: providerId, model: chosenModel, reply: content };
  }

  if (providerId === 'gemini') {
    const base = (endpointOverride || provider.endpoint).replace(/\/+$/, '');
    const url = `${base}/${encodeURIComponent(chosenModel)}:generateContent?key=${encodeURIComponent(apiKey.trim())}`;
    const res = await fetchImpl(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
      }),
    });
    if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
    const data = await res.json();
    const content =
      data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text ?? '')
        .join('\n')
        .trim() ?? '';
    if (!content) throw new Error('Gemini returned empty content.');
    return { provider: providerId, model: chosenModel, reply: content };
  }

  // Local Ollama (127.0.0.1)
  const url = endpointOverride || provider.endpoint;
  const res = await fetchImpl(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: chosenModel,
      stream: false,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt },
      ],
    }),
  });
  if (!res.ok) throw new Error(`Ollama HTTP ${res.status}`);
  const data = await res.json();
  const content = data?.message?.content;
  if (!content) throw new Error('Ollama returned empty content.');
  return { provider: providerId, model: chosenModel, reply: content };
}
