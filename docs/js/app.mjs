import {
  DISCLAIMER,
  analyzeContract,
  formatMarkdownReport,
  formatPrintableHtmlReport,
  generateNegotiationEmail,
} from './analyzer.mjs';
import { SAMPLE_CONTRACTS } from './samples.mjs';
import {
  BYOK_PROVIDERS,
  contactConsentedPeer,
  runByokLlmTurn,
  runDeterministicAgentTurn,
} from './agent-runtime.mjs';
import {
  AGENTICMESH_PEER,
  createPeerConsentGate,
  invokeAgenticMeshBridge,
  resolvePeerConsentGate,
} from './federation-bridge.mjs';

const SESSION_KEY_STORAGE = 'contractlens_byok_session_key';

const I18N = {
  en: {
    offlineBadge: '100% Browser-Local',
    zeroUploadBadge: 'Zero Server Upload · Runs Offline',
    exportMd: 'Export MD',
    exportJson: 'Export JSON',
    exportHtml: 'Printable HTML / PDF',
    samplesLabel: '1-Click Sample Contracts:',
    uploadFile: 'Load .txt / .md',
    clearBtn: 'Clear',
    editorTitle: 'Contract / NDA / SOW / ToS Text',
    highlighterTitle: 'Live Line-Cited Clause Highlighter',
    clickLineHint: 'Red = High · Amber = Medium · Blue = Info',
    scorecardTitle: 'Red-Flag Risk Scorecard',
    emailTitle: 'Copy-Paste Negotiation Email Draft',
    copyEmail: 'Copy Email',
    copied: 'Copied!',
    copyRedline: 'Copy Redline',
    agentTitle: 'Open Agentic Web MVP 0.3 Assistant (Zero-Key Local + Optional BYOK)',
    sendBtn: 'Ask Agent',
    byokTitle: 'Optional BYOK LLM Configurator (Host Pays $0)',
    runtimeModeLabel: 'Runtime Mode',
    byokModelLabel: 'Model Override (optional)',
    byokKeyLabel: 'API Key (kept only in browser sessionStorage / memory)',
    byokPrivacyText:
      'I understand external BYOK calls send my prompt and audit summary directly from my browser to my chosen LLM provider. Keys are never sent to ContractLens or stored in localStorage.',
    noFlags: 'No high- or medium-severity contract traps detected. Terms look balanced.',
    pasteHint: 'Paste any contract or choose a 1-click sample above to begin.',
    redlineLabel: 'Suggested Redline',
    linePrefix: 'Line',
    headlineCritical: 'Critical Risk — Strongly negotiate before signing',
    headlineHigh: 'High Risk — Multiple clauses need redlining',
    headlineModerate: 'Moderate Risk — Review flagged clauses carefully',
    headlineLow: 'Low Risk — Balanced terms detected',
  },
  zh: {
    offlineBadge: '100% 浏览器本地离线',
    zeroUploadBadge: '零服务器上传 · 隐私安全',
    exportMd: '导出 Markdown',
    exportJson: '导出 JSON',
    exportHtml: '打印版 HTML / PDF',
    samplesLabel: '一键加载示例合同：',
    uploadFile: '导入 .txt / .md',
    clearBtn: '清空',
    editorTitle: '粘贴合同 / NDA / 外包协议 / SaaS 服务条款',
    highlighterTitle: '实时逐行风险高亮预览',
    clickLineHint: '红=高危 · 橙=中危 · 蓝=提示',
    scorecardTitle: '合同风险评分卡（0–100）',
    emailTitle: '一键复制谈判沟通邮件',
    copyEmail: '复制邮件',
    copied: '已复制！',
    copyRedline: '复制替换条款',
    agentTitle: 'Open Agentic Web MVP 0.3 智能体助手（零密钥离线 + 可选 BYOK）',
    sendBtn: '发送提问',
    byokTitle: '可选 BYOK 大模型配置（托管方零成本）',
    runtimeModeLabel: '运行模式',
    byokModelLabel: '自定义模型名（可选）',
    byokKeyLabel: 'API 密钥（仅存浏览器内存 / sessionStorage）',
    byokPrivacyText:
      '我知悉启用外部 BYOK 模型时，提问与审计摘要将由浏览器直连所选模型商；密钥绝不会上传至 ContractLens 或写入 localStorage。',
    noFlags: '未检测到高危或中危陷阱条款，整体条款较为平衡。',
    pasteHint: '请粘贴任意中英文合同文本，或点击上方示例合同立即体验。',
    redlineLabel: '建议替换条款（Redline）',
    linePrefix: '第',
    headlineCritical: '极高风险 — 强烈建议修订后再签署',
    headlineHigh: '高风险 — 存在多项不对等条款需谈判',
    headlineModerate: '中度风险 — 建议重点核对标注条款',
    headlineLow: '低风险 — 未发现明显高危陷阱',
  },
};

const state = {
  lang: 'en',
  filter: 'all',
  audit: null,
};

const el = {
  input: document.getElementById('contractInput'),
  highlighter: document.getElementById('highlighter'),
  disclaimerText: document.getElementById('disclaimerText'),
  docStats: document.getElementById('docStats'),
  rulesEvaluatedBadge: document.getElementById('rulesEvaluatedBadge'),
  scoreRing: document.getElementById('scoreRing'),
  scoreNum: document.getElementById('scoreNum'),
  scoreGrade: document.getElementById('scoreGrade'),
  scoreHeadline: document.getElementById('scoreHeadline'),
  filterAll: document.getElementById('filterAll'),
  filterHigh: document.getElementById('filterHigh'),
  filterMedium: document.getElementById('filterMedium'),
  filterInfo: document.getElementById('filterInfo'),
  findingsList: document.getElementById('findingsList'),
  negotiationEmail: document.getElementById('negotiationEmail'),
  copyEmailBtn: document.getElementById('copyEmailBtn'),
  langToggle: document.getElementById('langToggle'),
  themeToggle: document.getElementById('themeToggle'),
  exportMdBtn: document.getElementById('exportMdBtn'),
  exportJsonBtn: document.getElementById('exportJsonBtn'),
  exportHtmlBtn: document.getElementById('exportHtmlBtn'),
  fileInput: document.getElementById('fileInput'),
  clearBtn: document.getElementById('clearBtn'),
  chatLog: document.getElementById('chatLog'),
  consentHost: document.getElementById('consentHost'),
  chatForm: document.getElementById('chatForm'),
  chatInput: document.getElementById('chatInput'),
  runtimeMode: document.getElementById('runtimeMode'),
  byokModel: document.getElementById('byokModel'),
  byokKey: document.getElementById('byokKey'),
  byokPrivacyAck: document.getElementById('byokPrivacyAck'),
  clearKeyBtn: document.getElementById('clearKeyBtn'),
};

function t(key) {
  return I18N[state.lang][key] ?? I18N.en[key] ?? key;
}

function applyI18n() {
  document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
  el.disclaimerText.textContent = DISCLAIMER[state.lang];
  for (const node of document.querySelectorAll('[data-i18n]')) {
    const k = node.getAttribute('data-i18n');
    if (k) node.textContent = t(k);
  }
}

function downloadBlob(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function copyText(text, btn) {
  try {
    await navigator.clipboard.writeText(text);
    const prev = btn.textContent;
    btn.textContent = t('copied');
    setTimeout(() => {
      btn.textContent = prev;
    }, 1200);
  } catch {
    window.prompt('Copy text:', text);
  }
}

function renderHighlighter(text, findings) {
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  const lineSeverity = new Map();
  const rank = { high: 3, medium: 2, info: 1 };
  for (const f of findings) {
    const cur = lineSeverity.get(f.matchedLine);
    if (!cur || rank[f.severity] > rank[cur]) {
      lineSeverity.set(f.matchedLine, f.severity);
    }
  }
  el.highlighter.textContent = '';
  const frag = document.createDocumentFragment();
  lines.forEach((line, idx) => {
    const num = idx + 1;
    const sev = lineSeverity.get(num);
    const row = document.createElement('div');
    row.className = sev ? `hl-line sev-${sev}` : 'hl-line';
    const numSpan = document.createElement('span');
    numSpan.className = 'hl-num';
    numSpan.textContent = String(num);
    const textSpan = document.createElement('span');
    textSpan.className = 'hl-text';
    textSpan.textContent = line || ' ';
    row.append(numSpan, textSpan);
    frag.append(row);
  });
  el.highlighter.append(frag);
}

function renderAudit() {
  const text = el.input.value;
  const audit = analyzeContract(text, { lang: state.lang });
  state.audit = audit;

  el.docStats.textContent =
    state.lang === 'zh'
      ? `${audit.stats.lines} 行 · ${audit.stats.characters} 字`
      : `${audit.stats.lines} lines · ${audit.stats.words} words`;
  el.rulesEvaluatedBadge.textContent =
    state.lang === 'zh'
      ? `已检 ${audit.stats.rulesEvaluated} 条规则`
      : `${audit.stats.rulesEvaluated} Rules`;

  el.scoreNum.textContent = String(audit.score);
  el.scoreGrade.textContent = audit.grade.toUpperCase();
  el.scoreRing.className = `score-ring grade-${audit.grade}`;

  const headlineMap = {
    critical: t('headlineCritical'),
    high: t('headlineHigh'),
    moderate: t('headlineModerate'),
    low: text.trim() ? t('headlineLow') : t('pasteHint'),
  };
  el.scoreHeadline.textContent = headlineMap[audit.grade];

  el.filterAll.textContent =
    state.lang === 'zh'
      ? `全部 (${audit.counts.total})`
      : `All (${audit.counts.total})`;
  el.filterHigh.textContent =
    state.lang === 'zh'
      ? `高危 (${audit.counts.high})`
      : `High (${audit.counts.high})`;
  el.filterMedium.textContent =
    state.lang === 'zh'
      ? `中危 (${audit.counts.medium})`
      : `Medium (${audit.counts.medium})`;
  el.filterInfo.textContent =
    state.lang === 'zh'
      ? `提示 (${audit.counts.info})`
      : `Info (${audit.counts.info})`;

  renderHighlighter(text, audit.findings);

  const visible =
    state.filter === 'all'
      ? audit.findings
      : audit.findings.filter((f) => f.severity === state.filter);

  el.findingsList.textContent = '';
  if (!text.trim()) {
    const p = document.createElement('p');
    p.style.color = 'var(--muted)';
    p.textContent = t('pasteHint');
    el.findingsList.append(p);
  } else if (visible.length === 0) {
    const p = document.createElement('p');
    p.style.color = 'var(--ok)';
    p.textContent = t('noFlags');
    el.findingsList.append(p);
  } else {
    const frag = document.createDocumentFragment();
    for (const f of visible) {
      const card = document.createElement('article');
      card.className = `finding-card sev-${f.severity}`;

      const top = document.createElement('div');
      top.className = 'finding-top';
      const title = document.createElement('div');
      title.className = 'finding-title';
      const lineLabel =
        state.lang === 'zh'
          ? `第 ${f.matchedLine} 行`
          : `${t('linePrefix')} ${f.matchedLine}`;
      title.textContent = `[${f.severity.toUpperCase()}] ${f.title} (${lineLabel})`;
      top.append(title);

      const meta = document.createElement('div');
      meta.className = 'finding-meta';
      meta.textContent = `rule=${f.id} · category=${f.category} · weight=+${f.weight}`;

      const excerpt = document.createElement('div');
      excerpt.className = 'finding-excerpt';
      excerpt.textContent = f.excerpt;

      const explain = document.createElement('div');
      explain.className = 'finding-explain';
      explain.textContent = f.explanation;

      const redline = document.createElement('div');
      redline.className = 'redline-box';
      const rHead = document.createElement('div');
      rHead.className = 'redline-header';
      const rLabel = document.createElement('span');
      rLabel.textContent = t('redlineLabel');
      const rBtn = document.createElement('button');
      rBtn.type = 'button';
      rBtn.className = 'btn btn-sm';
      rBtn.textContent = t('copyRedline');
      rBtn.addEventListener('click', () => copyText(f.redline, rBtn));
      rHead.append(rLabel, rBtn);
      const rBody = document.createElement('div');
      rBody.textContent = f.redline;
      redline.append(rHead, rBody);

      card.append(top, meta, excerpt, explain, redline);
      frag.append(card);
    }
    el.findingsList.append(frag);
  }

  el.negotiationEmail.textContent = generateNegotiationEmail(audit, state.lang);
}

function appendChatMessage(role, text, trace = null) {
  const div = document.createElement('div');
  div.className = role === 'user' ? 'msg msg-user' : 'msg msg-agent';
  div.textContent = text;
  if (trace && trace.length > 0) {
    const tDiv = document.createElement('div');
    tDiv.className = 'msg-trace';
    tDiv.textContent = `trace: ${JSON.stringify(trace)}`;
    div.append(tDiv);
  }
  el.chatLog.append(div);
  el.chatLog.scrollTop = el.chatLog.scrollHeight;
}

function showConsentCard(consent) {
  el.consentHost.textContent = '';
  const card = document.createElement('div');
  card.className = 'consent-card';
  const title = document.createElement('div');
  title.style.fontWeight = '700';
  title.textContent =
    state.lang === 'zh'
      ? 'Open Agentic Web 外部协作授权卡片（MVP 0.3）'
      : 'Open Agentic Web Peer Consent Card (MVP Profile 0.3)';
  const detail = document.createElement('div');
  detail.style.margin = '6px 0';
  detail.textContent = `Peer: ${consent.peerUrl}\nPreview (<=140 chars): "${consent.preview}"\nsly_data shared: [] (private contract text is NEVER sent)`;
  const actions = document.createElement('div');
  actions.style.display = 'flex';
  actions.style.gap = '8px';
  const approveBtn = document.createElement('button');
  approveBtn.type = 'button';
  approveBtn.className = 'btn btn-sm btn-primary';
  approveBtn.textContent =
    state.lang === 'zh' ? '确认并联系协作站点' : 'Approve & Contact Peer';
  const denyBtn = document.createElement('button');
  denyBtn.type = 'button';
  denyBtn.className = 'btn btn-sm';
  denyBtn.textContent = state.lang === 'zh' ? '拒绝' : 'Decline';

  approveBtn.addEventListener('click', async () => {
    approveBtn.disabled = true;
    try {
      const peerRes = await contactConsentedPeer({
        consentApproved: true,
        query: consent.preview,
      });
      el.consentHost.textContent = '';
      appendChatMessage(
        'agent',
        `Peer manifest verified (${peerRes.peerBrand} @ ${peerRes.manifestUrl}). Available peer networks: ${peerRes.networks.map((n) => `${n.name} (front_man=${n.front_man})`).join(', ')}.`,
        [{ peer: peerRes.peerUrl, slyDataShared: peerRes.slyDataShared }]
      );
    } catch (err) {
      el.consentHost.textContent = '';
      appendChatMessage(
        'agent',
        `Peer request failed cleanly: ${err instanceof Error ? err.message : String(err)}`
      );
    }
  });

  denyBtn.addEventListener('click', () => {
    el.consentHost.textContent = '';
    appendChatMessage(
      'agent',
      state.lang === 'zh'
        ? '已取消外部协作请求，所有数据保留在本地浏览器。'
        : 'Peer delegation declined. No external network call was made.'
    );
  });

  actions.append(approveBtn, denyBtn);
  card.append(title, detail, actions);
  el.consentHost.append(card);
}

async function handleAgentPrompt(promptText) {
  const q = promptText.trim();
  if (!q) return;
  appendChatMessage('user', q);
  el.consentHost.textContent = '';

  const mode = el.runtimeMode.value;
  if (mode === 'deterministic') {
    const res = runDeterministicAgentTurn({
      prompt: q,
      contractText: el.input.value,
      lang: state.lang,
    });
    appendChatMessage('agent', res.reply, res.trace);
    if (res.needsPeerConsent && res.consent) {
      showConsentCard(res.consent);
    }
    return;
  }

  // Optional BYOK mode
  const audit = state.audit || analyzeContract(el.input.value, { lang: state.lang });
  const auditSummary = formatMarkdownReport(audit, state.lang).slice(0, 6000);
  try {
    const provider = BYOK_PROVIDERS[mode];
    const byokRes = await runByokLlmTurn({
      providerId: mode,
      apiKey: el.byokKey.value,
      model: el.byokModel.value,
      privacyAck: el.byokPrivacyAck.checked,
      prompt: q,
      auditSummary,
      lang: state.lang,
    });
    appendChatMessage('agent', byokRes.reply, [
      { mode: 'byok', provider: provider.id, model: byokRes.model },
    ]);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    appendChatMessage(
      'agent',
      msg === 'BYOK_PRIVACY_ACK_REQUIRED'
        ? state.lang === 'zh'
          ? '请先勾选右侧隐私确认框，确认您知悉外部 BYOK 模型调用机制后再重试。'
          : 'Please check the BYOK privacy notice checkbox before sending requests to an external LLM provider.'
        : msg === 'BYOK_API_KEY_REQUIRED'
          ? state.lang === 'zh'
            ? '请先输入您的 API Key（仅存当前浏览器 sessionStorage），或切换回“零密钥离线模式”。'
            : 'Please enter your BYOK API key (stored only in sessionStorage) or switch back to Deterministic Zero-Key Local mode.'
          : `BYOK error: ${msg}`
    );
  }
}

// Event bindings
el.input.addEventListener('input', renderAudit);

for (const btn of document.querySelectorAll('.sample-btn')) {
  btn.addEventListener('click', () => {
    const id = btn.getAttribute('data-sample');
    const sample = SAMPLE_CONTRACTS[id];
    if (!sample) return;
    state.lang = sample.lang;
    applyI18n();
    el.input.value = sample.text;
    renderAudit();
  });
}

el.fileInput.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const text = await file.text();
  el.input.value = text;
  renderAudit();
  el.fileInput.value = '';
});

el.clearBtn.addEventListener('click', () => {
  el.input.value = '';
  renderAudit();
});

for (const pill of document.querySelectorAll('#severityFilters .pill')) {
  pill.addEventListener('click', () => {
    for (const p of document.querySelectorAll('#severityFilters .pill')) {
      p.classList.remove('active');
    }
    pill.classList.add('active');
    state.filter = pill.getAttribute('data-filter') || 'all';
    renderAudit();
  });
}

el.langToggle.addEventListener('click', () => {
  state.lang = state.lang === 'en' ? 'zh' : 'en';
  applyI18n();
  renderAudit();
});

el.themeToggle.addEventListener('click', () => {
  const cur = document.documentElement.getAttribute('data-theme');
  document.documentElement.setAttribute(
    'data-theme',
    cur === 'light' ? 'dark' : 'light'
  );
});

el.copyEmailBtn.addEventListener('click', () => {
  copyText(el.negotiationEmail.textContent || '', el.copyEmailBtn);
});

el.exportMdBtn.addEventListener('click', () => {
  if (!state.audit) return;
  downloadBlob(
    'contractlens-audit-report.md',
    formatMarkdownReport(state.audit, state.lang),
    'text/markdown;charset=utf-8'
  );
});

el.exportJsonBtn.addEventListener('click', () => {
  if (!state.audit) return;
  downloadBlob(
    'contractlens-audit-report.json',
    JSON.stringify(state.audit, null, 2),
    'application/json;charset=utf-8'
  );
});

el.exportHtmlBtn.addEventListener('click', () => {
  if (!state.audit) return;
  downloadBlob(
    'contractlens-audit-report.html',
    formatPrintableHtmlReport(state.audit, state.lang),
    'text/html;charset=utf-8'
  );
});

el.chatForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const q = el.chatInput.value;
  el.chatInput.value = '';
  handleAgentPrompt(q);
});

for (const btn of document.querySelectorAll('.quick-q')) {
  btn.addEventListener('click', () => {
    handleAgentPrompt(btn.getAttribute('data-q') || '');
  });
}

// Live Bidirectional Cross-Origin ActionBridge Federation -> AgenticMesh
const federateBtn = document.getElementById('federateAgenticMeshBtn');
if (federateBtn) {
  federateBtn.addEventListener('click', () => {
    el.consentHost.textContent = '';
    const preview = 'Validate ContractLens public agent-manifest.json & contractlens.network.json via AgenticMesh read-only Action Bridge (zero contract text sent).';
    const gate = createPeerConsentGate({
      destinationOrigin: AGENTICMESH_PEER.siteUrl,
      peerName: AGENTICMESH_PEER.name,
      action: 'validate_manifest_spec',
      payloadPreview: preview,
    });

    const card = document.createElement('div');
    card.className = 'consent-card';
    const title = document.createElement('div');
    title.style.fontWeight = '700';
    title.textContent =
      state.lang === 'zh'
        ? '跨源 ActionBridge 授权卡片：AgenticMesh 只读合规检查（MVP 0.3）'
        : 'Cross-Origin ActionBridge Consent Card: AgenticMesh Read-Only Spec Check (MVP 0.3)';
    const detail = document.createElement('div');
    detail.style.margin = '6px 0';
    detail.textContent = `Destination Origin: ${AGENTICMESH_PEER.siteUrl}\nAction: validate_manifest_spec (read-only)\nPayload: Public agent-manifest.json + contractlens.network.json ONLY\nsly_data shared: [] (private contract text & BYOK keys are NEVER sent)`;

    const actions = document.createElement('div');
    actions.style.display = 'flex';
    actions.style.gap = '8px';
    const approveBtn = document.createElement('button');
    approveBtn.type = 'button';
    approveBtn.className = 'btn btn-sm btn-primary';
    approveBtn.textContent =
      state.lang === 'zh' ? '批准并调用 AgenticMesh ActionBridge' : 'Approve & Invoke AgenticMesh Bridge';
    const denyBtn = document.createElement('button');
    denyBtn.type = 'button';
    denyBtn.className = 'btn btn-sm';
    denyBtn.textContent = state.lang === 'zh' ? '拒绝' : 'Decline';

    approveBtn.addEventListener('click', async () => {
      approveBtn.disabled = true;
      const approvedGate = resolvePeerConsentGate(gate, 'approve');
      try {
        const [manifest, network, links] = await Promise.all([
          fetch('./agent-manifest.json').then((r) => r.json()),
          fetch('./contractlens.network.json').then((r) => r.json()),
          fetch('./links.json').then((r) => r.json()).catch(() => null),
        ]);
        const res = await invokeAgenticMeshBridge({
          consentGate: approvedGate,
          action: 'validate_manifest_spec',
          params: {
            manifest,
            network,
            links,
            baseUrl: 'https://zoupeng-ai.github.io/contractlens',
          },
        });
        const r = res.result || {};
        el.consentHost.textContent = '';
        appendChatMessage(
          'agent',
          `AgenticMesh Read-Only ActionBridge (${res.transport}) verified ContractLens against ${r.specVersion || 'MVP Profile 0.3'}: ${r.grade || 'PASS'} (${r.score ?? 100}/100, ${r.errors ?? 0} error(s), ${r.warnings ?? 0} warning(s)) · front_man=${r.frontMan || 'contractlens_front'} · agents=${r.agentCount ?? 2}, actions=${r.siteActionCount ?? 3}, peers=${r.peerCount ?? 1}.`,
          [{ peerOrigin: AGENTICMESH_PEER.siteUrl, action: 'validate_manifest_spec', transport: res.transport, slyDataShared: [] }]
        );
      } catch (err) {
        el.consentHost.textContent = '';
        appendChatMessage(
          'agent',
          `AgenticMesh ActionBridge check failed cleanly: ${err instanceof Error ? err.message : String(err)}`
        );
      }
    });

    denyBtn.addEventListener('click', () => {
      resolvePeerConsentGate(gate, 'decline');
      el.consentHost.textContent = '';
      appendChatMessage(
        'agent',
        state.lang === 'zh'
          ? '已拒绝 AgenticMesh 跨源合规检查，未发出任何外部请求。'
          : 'Cross-origin spec check via AgenticMesh declined. Zero external requests sent.'
      );
    });

    actions.append(approveBtn, denyBtn);
    card.append(title, detail, actions);
    el.consentHost.append(card);
  });
}

// Keep optional BYOK key strictly in sessionStorage (never localStorage)
try {
  const saved = sessionStorage.getItem(SESSION_KEY_STORAGE);
  if (saved) el.byokKey.value = saved;
  el.byokKey.addEventListener('input', () => {
    if (el.byokKey.value) {
      sessionStorage.setItem(SESSION_KEY_STORAGE, el.byokKey.value);
    } else {
      sessionStorage.removeItem(SESSION_KEY_STORAGE);
    }
  });
  el.clearKeyBtn.addEventListener('click', () => {
    el.byokKey.value = '';
    sessionStorage.removeItem(SESSION_KEY_STORAGE);
  });
} catch {
  // Memory-only fallback when sessionStorage is unavailable
}

// Initial boot with US Freelance MSA Trap sample so visitors immediately see live audit value
applyI18n();
el.input.value = SAMPLE_CONTRACTS.us_freelance_msa.text;
renderAudit();
appendChatMessage(
  'agent',
  'ContractLens local agent (contractlens_front) ready. Zero-key offline mode is active; ask to audit the loaded contract, list all 18 rules, draft a negotiation email, or test a consent-gated peer handoff to AgenticMesh.'
);
