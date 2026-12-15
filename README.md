# ContractLens

**100% Browser-Local Bilingual (EN/ZH) Freelancer Contract & SaaS ToS Red-Flag Auditor — and Open Agentic Web MVP Profile 0.3 Peer Site.**

- **Live Web App (GitHub Pages):** https://zoupeng-ai.github.io/contractlens/
- **Open Agentic Web Manifest:** https://zoupeng-ai.github.io/contractlens/agent-manifest.json
- **Neuro SAN / Open Agentic Web Network:** https://zoupeng-ai.github.io/contractlens/contractlens.network.json
- **Peer Agentic Site:** [AgenticMesh Release Coordinator](https://zoupeng-ai.github.io/agentic-mesh/)
- **Freelancer Suite:** **ContractLens** (pre-sign contract audit) → **WorkProof** (signed delivery proof) → **InvoiceCraft** (clean invoicing)

> **Disclaimer:** ContractLens is an offline, deterministic rule-based clause checklist for educational and negotiation-preparation purposes only. It does **not** constitute legal advice and does not replace a licensed attorney.

---

## Why ContractLens?

Freelancers, indie developers, and small businesses routinely sign Master Services Agreements (MSAs), NDAs, SOWs, and SaaS Terms of Service containing hidden traps—uncapped indemnification, background-IP grabs, Net-90 pay-when-paid delays, silent auto-renewals, or perpetual AI training rights—without wanting to upload confidential client contracts to a cloud SaaS.

ContractLens runs **100% locally in your browser or Node.js terminal** with **zero runtime dependencies** and **zero server uploads**:

- **18 Deterministic Bilingual (EN + ZH) Clause Rules** across liability, IP ownership, payment traps, termination, scope creep, restrictive covenants, dispute resolution, confidentiality, and AI data training.
- **Exact Line-Number Citations & Live Clause Highlighter**: every finding cites its 1-based line number and exact matched excerpt.
- **Risk Scorecard (0–100)** grouped by High / Medium / Info severity.
- **Copy-Paste Redlines & Negotiation Emails** in both English and Chinese.
- **Exportable Audit Reports**: printable HTML/PDF, Markdown (`.md`), and structured JSON (`.json`).
- **4 Built-In Sample Contracts**: US Freelance MSA Trap, Chinese Outsourcing Agreement Trap (`中文软件外包合同陷阱`), SaaS Enterprise ToS, and a Balanced Clean Benchmark (0 false positives).

---

## Node.js CLI (Zero Dependencies)

Requires Node.js 20+:

```bash
# Audit any local .txt or .md contract file
node src/cli.mjs audit path/to/agreement.md

# Force Chinese output or emit JSON / Markdown
node src/cli.mjs audit path/to/contract.txt --lang zh --md
node src/cli.mjs audit path/to/contract.txt --json --fail-on high

# Run built-in samples
node src/cli.mjs sample us_freelance_msa
node src/cli.mjs sample cn_outsourcing_trap --lang zh
node src/cli.mjs sample clean_balanced --json

# List all 18 deterministic risk rules
node src/cli.mjs rules --lang en
```

Exit code is `0` on success, `1` on invalid usage/IO error, and `2` when `--fail-on high|medium` detects matching findings.

---

## Open Agentic Web MVP Profile 0.3 Compliance

ContractLens ships as a fully static, self-contained **Open Agentic Web MVP Profile 0.3** agentic website:

- **Manifests & Discovery:** `docs/agent-manifest.json`, `docs/.well-known/agent-manifest.json`, `docs/.well-known/agent-card.json`, `docs/.well-known/nsdeploy.json`, `docs/.well-known/nsdeploy-agent.json`, `docs/agent-mcp.json`
- **Multi-Agent Network:** `docs/contractlens.network.json` (`contractlens_front` + internal `redline_specialist` + 3 read-only `website_*` toolbox actions + external peer link to `https://zoupeng-ai.github.io/agentic-mesh/release_coordinator`), validated with **0 errors** against upstream `cognizant-ai-labs/agentic-web` `validation.gen.mjs`.
- **Peer Linking & Consent Card:** `docs/links.json` declares `agentic_mesh_release` with `peer_policy.mode = "closed"`, `sly_data: []` (deny-by-default), and an explicit visitor consent card showing a concise `<=140`-character preview before any peer request.
- **Read-Only Action Bridge (`docs/bridge/action-bridge.html`, `docs/js/action-bridge.mjs`):** Exposes strictly read-only actions (`audit_clause_text`, `list_risk_rules`, `generate_redline_template`) with origin allowlist validation and fail-closed rejection of unknown/mutating calls.
- **Zero-Key Local Runtime + Optional BYOK LLM Configurator:** Works completely offline with zero API keys; optionally connects from the browser directly to OpenAI, Anthropic, Google Gemini, OpenRouter, or local Ollama (`127.0.0.1:11434`) with keys kept strictly in browser memory/`sessionStorage` (host pays $0) and an explicit privacy confirmation gate before any external BYOK call.

---

## Testing & Validation

```bash
npm test
npm run validate:oaw
```

## License

MIT — see [LICENSE](./LICENSE).
