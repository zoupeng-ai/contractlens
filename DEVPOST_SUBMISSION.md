# Devpost Submission — Open Agentic Web Challenge

## Project Name
**ContractLens** — Offline-First Bilingual Contract & ToS Red-Flag Auditor (Open Agentic Web MVP Profile 0.3 Peer Site)

## Live Links
- **Official Open Agentic Web Directory Listing (TRIPLE-MERGED):** https://github.com/cognizant-ai-labs/agentic-web/pull/238 (MERGED into `docs/agentic_websites.md` alongside federated peers **AgenticMesh** PR https://github.com/cognizant-ai-labs/agentic-web/pull/237 and **FlightRights** PR https://github.com/cognizant-ai-labs/agentic-web/pull/239, approved & merged by `ofrancon` on `2026-12-16`, merge commit `6b341e3499ef17f37aac5b4e4e17bab3042df972`)
- **Architecture Diagram (Zero-External-Asset SVG):** `docs/architecture.svg` (`https://zoupeng-ai.github.io/contractlens/architecture.svg`)
- **1-Command Judge Verification:** `npm run judge:verify`
- **Live Agentic Website (GitHub Pages):** https://zoupeng-ai.github.io/contractlens/
- **Open Agentic Web Manifest (Root):** https://zoupeng-ai.github.io/contractlens/agent-manifest.json
- **Open Agentic Web Manifest (`.well-known`):** https://zoupeng-ai.github.io/contractlens/.well-known/agent-manifest.json
- **Neuro SAN Network Definition:** https://zoupeng-ai.github.io/contractlens/contractlens.network.json
- **Peer Links (`links.json`):** https://zoupeng-ai.github.io/contractlens/links.json
- **Read-Only Action Bridge:** https://zoupeng-ai.github.io/contractlens/bridge/action-bridge.html
- **Federated Cross-Origin Peer (AgenticMesh — Live Bidirectional ActionBridge):** https://zoupeng-ai.github.io/agentic-mesh/
- **Source Repository (MIT):** https://github.com/zoupeng-ai/contractlens

---

## Inspiration
Freelancers, indie developers, and small engineering teams sign contracts (MSAs, NDAs, SOWs) and SaaS Terms of Service every week—yet uploading confidential client agreements to a hosted AI SaaS violates NDAs and leaks sensitive business data.

We built **ContractLens** to demonstrate what the **Open Agentic Web (MVP Profile 0.3)** unlocks when privacy is non-negotiable: a **100% static, browser-local, zero-key-by-default agentic website** that audits English and Chinese contracts offline, exposes a **read-only Action Bridge** for peer agentic sites, optionally supports **BYOK LLMs** (OpenAI, Anthropic, Gemini, OpenRouter, or local Ollama with host cost = $0), and coordinates safely with a separate live peer agentic website (**AgenticMesh Release Coordinator**) behind an explicit **consent card** and deny-by-default `sly_data` boundary.

---

## What It Does
1. **Deterministic Bilingual (EN/ZH) Clause Auditor (18 Rules):**
   - Audits pasted or uploaded contracts locally in milliseconds (zero server uploads) for uncapped indemnification, unlimited liability, overbroad IP assignment (prior/background IP & side projects), IP transfer before payment, perpetual AI-training rights, broad non-compete/non-solicitation, Net-60/90 & pay-when-paid delays, termination without notice/kill fee, unilateral pricing changes, silent auto-renewal, foreign arbitration / jury waivers, unlimited revisions, and structural omissions (missing liability cap, missing late/kill fees).
   - Produces an interactive **0–100 Risk Scorecard**, **live line-numbered clause highlighter**, **copyable replacement redlines**, **polite EN/ZH negotiation email drafts**, and **printable HTML/PDF, Markdown, and JSON reports**.
   - Includes a clear non-legal-advice disclaimer on every screen, CLI output, and exported report.
2. **Open Agentic Web MVP Profile 0.3 Multi-Agent Architecture:**
   - **Front Agent (`contractlens_front`) + Internal Specialist (`redline_specialist`)** defined in `docs/contractlens.network.json` and validated with **0 errors** against upstream `cognizant-ai-labs/agentic-web` `validation.gen.mjs`.
   - **Read-Only Action Bridge (`docs/bridge/action-bridge.html` + `docs/js/action-bridge.mjs`):** Exposes strictly read-only deterministic tools (`audit_clause_text`, `list_risk_rules`, `generate_redline_template`) to allowlisted peer origins while failing closed on any unknown or mutating request.
   - **Cross-Site Peer Delegation With Consent Card:** `docs/links.json` links `contractlens` to sibling live peer `https://zoupeng-ai.github.io/agentic-mesh/release_coordinator` (`peer_policy.mode: "closed"`, `sly_data: []`). Before contacting the peer, the browser displays a consent card showing the sanitized `<=140`-character preview and guarantees private contract text is never sent.
   - **Zero-Key Offline Runtime + Optional BYOK Configurator:** Runs completely offline without any API key; visitors may optionally supply an OpenAI, Anthropic, Gemini, OpenRouter, or local Ollama key stored strictly in browser memory/`sessionStorage` (never `localStorage`, never sent to host) behind an explicit privacy acknowledgment checkbox.
3. **Zero-Dependency Node.js CLI:**
   - `node src/cli.mjs audit <file.txt|md> [--lang en|zh] [--json] [--md] [--fail-on high|medium]` shares the exact same isomorphic ESM engine (`docs/js/analyzer.mjs`).

---

## How We Built It & Verification
- Pure zero-dependency ES Modules (`docs/js/analyzer.mjs`, `samples.mjs`, `site-actions.mjs`, `action-bridge.mjs`, `agent-runtime.mjs`, `app.mjs`) and zero external CDNs in `docs/index.html`.
- **Live Bidirectional Cross-Origin ActionBridge Federation (`ContractLens` ↔ `AgenticMesh` ↔ `FlightRights`):** All three federated peers are officially merged in `cognizant-ai-labs/agentic-web/docs/agentic_websites.md`:
  | Peer Site | Official Directory PR | Status | Merge Evidence |
  | :--- | :--- | :---: | :--- |
  | **AgenticMesh** | `cognizant-ai-labs/agentic-web#237` | **MERGED** | Merged into `docs/agentic_websites.md` (`validation.gen.mjs` 0 errors) |
  | **ContractLens** | `cognizant-ai-labs/agentic-web#238` | **MERGED** | Merged into `docs/agentic_websites.md` (`check_partner.mjs` OK) |
  | **FlightRights** | `cognizant-ai-labs/agentic-web#239` | **MERGED** | Approved & merged by `ofrancon` (`2026-12-16`, commit `6b341e3499ef17f37aac5b4e4e17bab3042df972`) |
  Click **"Cross-Origin Peer Spec Check via AgenticMesh"** inside ContractLens to approve a Visitor Consent Card and invoke AgenticMesh's live read-only `validate_manifest_spec` Action Bridge over `postMessage` (zero contract text or `sly_data` sent); in the reverse direction, both AgenticMesh and FlightRights invoke ContractLens's read-only `audit_clause_text` Action Bridge behind their own Visitor Consent Cards.
- **1-Command Judge Verification (`npm run judge:verify`):** Runs full automated unit/federation tests, OAW MVP Profile 0.3 bundle validation (`validate:oaw`), `.nojekyll` / `.well-known/*` / `docs/architecture.svg` integrity checks, and zero-CDN / zero-workflow hygiene audits.
- Validated `docs/contractlens.network.json` directly against upstream `cognizant-ai-labs/agentic-web` (`validation.gen.mjs` + `check_partner.mjs`) — **0 errors**.
- Automated `node --test` suite (**26 tests**, 100% passing) verifying EN & ZH clause detection, 0 false positives on the clean balanced benchmark contract, exact 1-based line citations, redline & report exports, CLI exit codes & JSON output, read-only Action Bridge origin/action fail-closed guards, bidirectional federation consent-gate & envelope validation, BYOK privacy gate, and Open Agentic Web MVP Profile 0.3 bundle conformance.

---

## Challenges & What's Next
- **Challenge:** Balancing bilingual (EN/ZH) clause recall against zero false positives on balanced agreements (especially for structural checks like missing liability caps and missing late/kill fees).
- **What's Next:** Expand peer-to-peer workflows across the Freelancer Protection Suite (`ContractLens` → `WorkProof` → `InvoiceCraft`) using Open Agentic Web read-only Action Bridges and optional local WebGPU / Ollama models.
