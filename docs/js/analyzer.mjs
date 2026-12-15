/**
 * ContractLens — Deterministic Bilingual (EN/ZH) Contract & ToS Red-Flag Analyzer.
 * Zero runtime dependencies; isomorphic ESM for browser and Node.js.
 */

export const ANALYZER_VERSION = '1.0.0';

export const DISCLAIMER = {
  en: 'Disclaimer: ContractLens is an offline, deterministic rule-based clause checklist for educational and negotiation-preparation purposes only. It does NOT constitute legal advice and does not replace a licensed attorney.',
  zh: '免责声明：ContractLens 是一款完全本地离线运行的确定性条款风险排查工具，仅用于签约前自查与沟通参考，不构成任何法律意见或律师代理服务，重大交易请咨询执业律师。',
};

export const SEVERITY_ORDER = { high: 0, medium: 1, info: 2 };

export const RISK_RULES = [
  {
    id: 'uncapped_indemnification',
    category: 'liability',
    severity: 'high',
    weight: 18,
    patterns: [
      /\b(?:unlimited|uncapped|without\s+(?:any\s+)?(?:cap|limit|limitation))\b[^.\n]{0,80}\bindemnif(?:y|ication)\b/i,
      /\bindemnif(?:y|ication)\b[^.\n]{0,120}\b(?:unlimited|uncapped|without\s+(?:any\s+)?(?:cap|limit|limitation)|any\s+and\s+all\s+claims[^.\n]{0,60}consequential)\b/i,
      /\bdefend,\s*indemnify,?\s*and\s*hold\s+harmless\b[^.\n]{0,120}\b(?:any\s+and\s+all|all\s+losses|consequential|indirect)\b/i,
      /(?:无上限|不设上限|全额连带)[^。\n]{0,40}(?:赔偿|补偿|免责担保)/u,
      /(?:赔偿|承担)[^。\n]{0,40}(?:全部直接及间接损失|一切直接和间接损失|全部连带赔偿责任)/u,
    ],
    title: {
      en: 'Uncapped or Overbroad Indemnification',
      zh: '无上限或过宽的赔偿/免责担保条款',
    },
    explanation: {
      en: 'Indemnifying a client for "any and all claims" or indirect/consequential losses without a dollar cap can expose an individual freelancer to catastrophic personal liability far exceeding the contract fee.',
      zh: '对“一切直接及间接损失”承担无上限或连带赔偿责任，可能导致个人开发者或小团队承担远超合同总金额的巨额赔偿风险。',
    },
    redline: {
      en: 'Each party shall indemnify the other solely for third-party IP infringement or gross negligence proven by final judgment, subject to the mutual aggregate liability cap equal to fees actually paid under this Agreement in the preceding 12 months, and excluding indirect or consequential damages.',
      zh: '任何一方仅就经生效判决确认的第三方知识产权侵权或重大过失承担赔偿责任；双方累计赔偿总额均不超过本合同项下实际已支付服务费用的100%，且均不对间接损失、利润损失或衍生损失承担责任。',
    },
    negotiationEmail: {
      en: 'Could we align Section [X] with standard mutual indemnification—limited to third-party IP infringement or gross negligence and capped at the fees actually paid under this SOW?',
      zh: '关于第[X]条赔偿条款，建议调整为对等条款：仅限于第三方知识产权侵权或重大过失，且累计赔偿上限以本合同实际已支付费用为限，不涵盖间接损失。',
    },
  },
  {
    id: 'unlimited_liability',
    category: 'liability',
    severity: 'high',
    weight: 18,
    patterns: [
      /\b(?:unlimited\s+liability|liability\s+shall\s+(?:not\s+be\s+limited|be\s+unlimited)|no\s+cap\s+on\s+(?:contractor(?:'s)?|vendor(?:'s)?|provider(?:'s)?|customer(?:'s)?|client(?:'s)?|your)?\s*liability)\b/i,
      /\bnotwithstanding\s+anything\s+to\s+the\s+contrary\b[^.\n]{0,100}\b(?:unlimited|no\s+limit)\b[^.\n]{0,40}\bliability\b/i,
      /(?:无限责任|无限赔偿责任|赔偿责任不设上限|责任不设上限|不受.*赔偿上限限制)/u,
    ],
    title: {
      en: 'Unlimited Liability Exposure',
      zh: '无限责任或单方排除责任上限',
    },
    explanation: {
      en: 'Exposing the contractor or customer to unlimited liability—especially when the counterparty caps its own liability—creates an asymmetric, uninsurable risk.',
      zh: '条款约定乙方/用户承担无限责任或排除责任上限（往往同时限制甲方自身责任），属于严重不对等且不可控的风险敞口。',
    },
    redline: {
      en: 'Except for willful misconduct or breach of confidentiality, each party’s aggregate liability arising out of or related to this Agreement shall not exceed the total fees actually paid or payable under the applicable SOW in the 12 months preceding the claim.',
      zh: '除故意违法行为或违反保密义务外，任何一方因本合同产生的累计赔偿责任总额，均不超过索赔发生前12个月内本合同项下实际已支付的服务费用总额。',
    },
    negotiationEmail: {
      en: 'To match my professional liability coverage, could we make the liability cap mutual at 1x the fees paid under this engagement and exclude consequential damages?',
      zh: '为了匹配个人/小团队的承保与风险承受能力，建议将责任上限约定为双方对等，以本合同已支付金额的1倍为限。',
    },
  },
  {
    id: 'overbroad_ip_assignment',
    category: 'ip',
    severity: 'high',
    weight: 16,
    patterns: [
      /\b(?:assigns?|transfers?)\b[^.\n]{0,120}\b(?:prior|pre-?existing|background)\s+(?:ip|intellectual\s+property|inventions?|tools?|code)\b/i,
      /\ball\s+(?:inventions?|works?|intellectual\s+property)\b[^.\n]{0,100}\b(?:whether\s+or\s+not|on\s+or\s+off|outside\s+of\s+working\s+hours|side\s+projects?)\b/i,
      /(?:既有知识产权|前期成果|背景知识产权|个人工具库|开源组件|业余时间.*创作|全部业余项目)[^。\n]{0,40}(?:归甲方所有|转让给甲方|全部归属甲方)/u,
      /(?:全部知识产权|一切发明创造)[^。\n]{0,40}(?:无论是否与本合同相关|包括.*既有|含.*前期)/u,
    ],
    title: {
      en: 'Overbroad IP Assignment (Captures Prior / Background IP or Side Projects)',
      zh: '过宽的知识产权转让（吞并既有资产或业余项目）',
    },
    explanation: {
      en: 'Assigning pre-existing tools, boilerplate libraries, background IP, or unrelated side projects strips you of reusable code and open-source work you built before or outside this engagement.',
      zh: '若约定将既有工具库、前期通用框架或与本项目无关的业余成果一并归属甲方，会导致你失去自身长期积累的复用资产甚至影响既有开源项目。',
    },
    redline: {
      en: 'Contractor retains all right, title, and interest in Contractor’s pre-existing tools, libraries, and general know-how (“Background IP”) and any work created outside this SOW. Contractor grants Client a non-exclusive, perpetual license to use any Background IP embedded in the Deliverables.',
      zh: '乙方在签署本合同前已拥有的通用代码、框架、工具库及行业经验（“背景知识产权”），以及与本合同无关的独立创作成果，仍归乙方所有。如交付物中嵌入背景知识产权，乙方授予甲方在交付物范围内的永久非独占使用许可。',
    },
    negotiationEmail: {
      en: 'I use reusable starter utilities and maintain independent side projects. Could we add a standard Background IP carve-out so Client owns 100% of custom deliverables while my pre-existing libraries remain licensed rather than assigned?',
      zh: '我在开发中会复用既有通用工具库并维护个人独立项目，建议在知识产权条款中明确区分“定制交付物”与“乙方既有背景知识产权”，定制部分全额归甲方，通用库给予甲方永久免费使用授权。',
    },
  },
  {
    id: 'work_for_hire_before_payment',
    category: 'ip',
    severity: 'high',
    weight: 14,
    patterns: [
      /\bwork\s+(?:made\s+)?for\s+hire\b[^.\n]{0,100}\b(?:upon\s+creation|from\s+the\s+moment\s+of\s+creation|regardless\s+of\s+payment|prior\s+to\s+payment)\b/i,
      /\bhereby\s+(?:irrevocably\s+)?assigns?\b[^.\n]{0,100}\b(?:upon\s+creation|regardless\s+of\s+payment|even\s+if\s+unpaid)\b/i,
      /(?:自创作完成之日|创作完成即|无论甲方是否支付|未付清款项前)[^。\n]{0,35}(?:知识产权归甲方|著作权归甲方|所有权归甲方)/u,
    ],
    title: {
      en: 'IP Transfers Before Full Payment ("Upon Creation")',
      zh: '未付清尾款即转移知识产权（创作完成即归属）',
    },
    explanation: {
      en: 'Transferring IP upon creation regardless of payment removes your primary leverage if an invoice goes unpaid.',
      zh: '约定无论是否付款、作品创作完成即自动归属甲方，一旦甲方拖欠尾款，乙方将丧失最核心的交付物权利抓手。',
    },
    redline: {
      en: 'All right, title, and interest in the Deliverables shall transfer to Client automatically upon Contractor’s receipt of full payment for the applicable milestone or invoice.',
      zh: '本合同项下定制交付物的知识产权，自甲方按约定付清对应阶段或全部服务费用的之日起自动转移归甲方所有。',
    },
    negotiationEmail: {
      en: 'Standard freelance practice ties IP transfer to receipt of full payment for the milestone. Could we update the IP clause so ownership transfers automatically upon full payment?',
      zh: '按行业惯例，建议将知识产权转移时点调整为“甲方付清相应阶段款项之日自动转移”，这样对双方都更公平透明。',
    },
  },
  {
    id: 'ai_training_perpetual_license',
    category: 'data_ai',
    severity: 'high',
    weight: 15,
    patterns: [
      /\b(?:perpetual|irrevocable|worldwide|royalty-?free)\b[^.\n]{0,120}\b(?:train(?:ing)?|improve|fine-?tune)\b[^.\n]{0,80}\b(?:ai|artificial\s+intelligence|machine\s+learning|llm|models?)\b/i,
      /\b(?:train(?:ing)?|fine-?tun(?:e|ing))\b[^.\n]{0,80}\b(?:ai|machine\s+learning|models?)\b[^.\n]{0,80}\b(?:your\s+content|customer\s+data|user\s+content|inputs?\s+and\s+outputs?)\b/i,
      /(?:永久|不可撤销|全球范围|免版税)[^。\n]{0,60}(?:训练|微调|优化)[^。\n]{0,30}(?:人工智能|AI|大模型|机器学习|算法模型)/u,
      /(?:用户数据|客户内容|上传内容)[^。\n]{0,40}(?:用于.*(?:模型训练|AI训练|大模型训练))/u,
    ],
    title: {
      en: 'Perpetual / Irrevocable Right to Train AI on Private Content',
      zh: '永久不可撤销地使用私有数据训练 AI 模型',
    },
    explanation: {
      en: 'Granting a vendor an irrevocable license to train AI models on private code, client documents, or prompts risks leaking confidential trade secrets and violating your own client NDAs.',
      zh: '允许平台永久、不可撤销地使用你的私有代码、客户文档或提示词训练大模型，可能导致商业秘密泄露并触发你对下游客户的保密违约。',
    },
    redline: {
      en: 'Provider shall NOT use Customer Data, prompts, source code, or outputs to train, fine-tune, or improve foundation or third-party AI/ML models without Customer’s explicit written opt-in.',
      zh: '未经客户明确书面勾选同意，服务提供方不得将客户数据、源代码、提示词或生成结果用于训练、微调或优化任何通用人工智能或第三方机器学习模型。',
    },
    negotiationEmail: {
      en: 'Because we handle confidential client work, we require a zero-training guarantee: could you confirm in writing (or via DPA addendum) that our workspace data and outputs are excluded from AI model training?',
      zh: '由于我们涉及客户保密资料，需确认贵方书面承诺（或在数据处理协议中明确）不将我们的输入内容、代码及输出结果用于 AI 模型训练。',
    },
  },
  {
    id: 'broad_non_compete',
    category: 'restrictions',
    severity: 'high',
    weight: 14,
    patterns: [
      /\bnon-?compete\b[^.\n]{0,120}\b(?:industry|sector|competitor|competing|months?|years?|worldwide|anywhere)\b/i,
      /\b(?:shall\s+not|agrees?\s+not\s+to)\b[^.\n]{0,80}\b(?:work\s+for|provide\s+services\s+to|engage\s+in|consult\s+for)\b[^.\n]{0,80}\b(?:any\s+competitor|competing\s+business|similar\s+(?:industry|market|product))\b/i,
      /(?:竞业限制|竞业禁止)[^。\n]{0,60}(?:同行业|竞争对手|同类产品|不得从事|年内|个月内)/u,
      /(?:不得为|禁止向)[^。\n]{0,40}(?:任何竞争对手|同行业企业|类似业务)[^。\n]{0,30}(?:提供服务|开发|咨询)/u,
    ],
    title: {
      en: 'Broad Non-Compete Restriction on Independent Contractor',
      zh: '针对自由职业者/外包方的宽泛竞业限制',
    },
    explanation: {
      en: 'Broad industry-wide non-competes block independent contractors from earning a living in their specialty without paying exclusivity compensation—and are unenforceable or illegal in many jurisdictions.',
      zh: '在不支付高额排他/竞业补偿的前提下限制独立开发者服务同行业客户，会直接切断你的主营收入来源。',
    },
    redline: {
      en: 'Nothing in this Agreement restricts Contractor from providing services to other clients, including clients in the same industry, provided Contractor strictly complies with the Confidentiality obligations and does not use Client’s Confidential Information.',
      zh: '本协议不构成排他合作，亦不限制乙方为其他客户（包括同行业客户）提供同类技术服务，但乙方应严格遵守保密条款，不得披露或使用甲方的商业秘密。',
    },
    negotiationEmail: {
      en: 'As an independent specialist working across this domain, I cannot sign an industry non-compete. I am happy to keep a strong NDA protecting your confidential information—could we remove the non-compete clause?',
      zh: '作为独立技术服务方，我无法签署行业级竞业限制条款；我完全接受严格的保密协议来保护贵方商业秘密，建议删除竞业限制条款。',
    },
  },
  {
    id: 'net60_net90_payment_delay',
    category: 'payment',
    severity: 'high',
    weight: 12,
    patterns: [
      /\bnet[-\s]?(?:60|75|90|120)\b/i,
      /\bwithin\s+(?:60|75|90|120)\s+(?:calendar\s+|business\s+)?days\s+(?:of|after|from)\s+(?:receipt\s+of\s+)?(?:an?\s+)?(?:undisputed\s+)?invoice\b/i,
      /(?:账期|付款期限|收到发票后)[^。\n]{0,25}(?:60|75|90|120)\s*(?:个)?(?:自然日|工作日|天|日)/u,
      /(?:60|75|90|120)\s*(?:个)?(?:自然日|工作日|天|日)内(?:支付|付款|结算)/u,
    ],
    title: {
      en: 'Extended Payment Delay (Net-60 / Net-90 / Net-120)',
      zh: '超长回款账期（60天/90天/120天）',
    },
    explanation: {
      en: 'Net-60 or Net-90 terms force freelancers to extend 2–3 months of interest-free credit to the client, creating severe cash-flow strain and higher default risk.',
      zh: '60天至120天的超长账期相当于让自由职业者或小团队无息垫资数月，现金流压力与坏账风险极高。',
    },
    redline: {
      en: 'Client shall pay an upfront deposit of 30% upon signing, with remaining milestone invoices due Net 15 (within 15 calendar days of invoice date). Past-due balances accrue interest at 1.5% per month, and Contractor may pause work if an invoice is more than 10 days overdue.',
      zh: '合同签署后甲方支付30%预付款；其余里程碑款项自开票/验收通知之日起15个自然日内付清（Net 15）。逾期未付的，按每日0.05%（或每月1.5%）计收逾期违约金，且逾期超10日乙方有权暂停后续交付。',
    },
    negotiationEmail: {
      en: 'For independent engagements my standard terms are 30% upfront and Net 15 on milestone invoices (rather than Net 60/90). Can your AP team accommodate Net 15 or Net 30 with a deposit?',
      zh: '作为独立服务方我较难承担60-90天的垫资账期，能否调整为签约30%定金 + 阶段交付后15日内结算（Net 15）？',
    },
  },
  {
    id: 'pay_when_paid',
    category: 'payment',
    severity: 'high',
    weight: 14,
    patterns: [
      /\bpay-?(?:when|if)-?paid\b/i,
      /\b(?:payment|compensation|fees?)\b[^.\n]{0,100}\b(?:contingent\s+upon|conditioned\s+upon|only\s+(?:after|when)\s+(?:company|agency|client)\s+receives\s+payment\s+from)\b/i,
      /(?:背靠背付款|以甲方收到(?:第三方|终端客户|业主|上游)款项为前提|收到终端客户付款后[^。\n]{0,20}支付)/u,
    ],
    title: {
      en: 'Pay-When-Paid / Back-to-Back Payment Contingency',
      zh: '“背靠背”付款条款（以第三方回款为前提）',
    },
    explanation: {
      en: 'Conditioning your payment on an agency or prime contractor collecting from their downstream customer shifts credit risk you cannot control onto you.',
      zh: '将你的回款绑定在甲方收到终端客户付款之后，相当于由你承担你无法控制也无法核查的下游信用与坏账风险。',
    },
    redline: {
      en: 'Client’s payment obligation to Contractor is independent of Client’s receipt of funds from any third party or end-client, and all undisputed invoices are due within 15 calendar days of delivery.',
      zh: '甲方向乙方支付服务费用的义务独立于甲方与任何第三方/终端客户之间的结算安排，不以甲方收到第三方款项为前提；甲方应在交付后15日内按期付款。',
    },
    negotiationEmail: {
      en: 'Because I have no contractual visibility into your end-client’s billing cycle, I cannot accept pay-when-paid terms. Could we tie invoice due dates directly to milestone delivery (Net 15)?',
      zh: '由于我无法核查或催收终端客户回款，无法接受“背靠背”付款条件，建议将付款节点直接与我方阶段交付验收挂钩（15日内结算）。',
    },
  },
  {
    id: 'termination_without_notice_or_kill_fee',
    category: 'termination',
    severity: 'high',
    weight: 12,
    patterns: [
      /\bterminate\b[^.\n]{0,80}\b(?:at\s+any\s+time|for\s+convenience|for\s+any\s+reason)\b[^.\n]{0,80}\b(?:without\s+(?:prior\s+)?notice|immediately|without\s+(?:any\s+)?(?:kill\s+fee|termination\s+fee|cancellation\s+fee|liability|penalty))\b/i,
      /\bno\s+(?:kill\s+fee|cancellation\s+fee|termination\s+fee)\b/i,
      /(?:随时单方解除|随时终止|无条件终止)[^。\n]{0,50}(?:无需提前通知|立即生效|不支付任何解约金|不承担任何补偿|无需支付违约金)/u,
    ],
    title: {
      en: 'Immediate Termination for Convenience Without Notice or Kill Fee',
      zh: '无通知期且无解约金的单方随时终止权',
    },
    explanation: {
      en: 'Allowing the client to cancel immediately without notice or a kill fee leaves you uncompensated for reserved calendar capacity and work-in-progress.',
      zh: '允许甲方随时单方解约且无需提前通知或支付解约补偿，会导致你为该项目预留的档期与在途工作量血本无归。',
    },
    redline: {
      en: 'Either party may terminate for convenience with at least 14 calendar days’ prior written notice. Upon termination without cause by Client, Client shall pay for all work performed through the effective termination date plus a 25% kill fee on the remaining unbilled milestone value.',
      zh: '任何一方提前14个自然日书面通知对方可协商终止本协议。如甲方无过错单方提前终止，应按已完成工作量据实结算，并按未完成部分合同金额的25%向乙方支付档期解约补偿金（Kill Fee）。',
    },
    negotiationEmail: {
      en: 'Since I block dedicated calendar capacity for this project, could we make termination mutual with 14 days’ written notice, payment for all work completed to date, and a 25% kill fee on the remaining current milestone?',
      zh: '由于项目需要提前锁定我的专属开发档期，建议将终止条款调整为双方对等的14日书面通知期，甲方无故提前终止时除结清已完成工作量外，另支付当前剩余里程碑25%的档期补偿金。',
    },
  },
  {
    id: 'unilateral_price_or_terms_change',
    category: 'governance',
    severity: 'medium',
    weight: 9,
    patterns: [
      /\b(?:modify|amend|change|update)\b[^.\n]{0,60}\b(?:these\s+terms|this\s+agreement|pricing|fees?)\b[^.\n]{0,80}\b(?:at\s+any\s+time|sole\s+discretion|without\s+prior\s+notice)\b/i,
      /(?:单方修改|随时修改|单方面变更)[^。\n]{0,40}(?:本协议|条款|价格|服务费用)[^。\n]{0,40}(?:无需征得|无需提前通知|立即生效|自行决定)/u,
    ],
    title: {
      en: 'Unilateral Terms or Pricing Modification Without Notice',
      zh: '单方随时修改条款或价格且无需同意',
    },
    explanation: {
      en: 'Letting one party rewrite contract terms or fees unilaterally at any time undermines predictable budgeting and locks you into unseen obligations.',
      zh: '允许一方在不提前通知且不经书面同意的情况下单方修改条款或价格，会使既有约定形同虚设并带来不可预测的成本暴涨。',
    },
    redline: {
      en: 'Material changes to this Agreement or pricing require at least 30 days’ advance written notice and apply only at the next renewal term; Customer may terminate without penalty prior to the effective date and receive a pro-rata refund of prepaid unused fees.',
      zh: '对本协议核心条款或价格的任何实质性变更，须至少提前30个自然日书面通知且仅适用于下一个续约周期；如另一方不同意变更，有权在生效前无违约解约并获退未消费预付款。',
    },
    negotiationEmail: {
      en: 'Could we require 30 days’ advance written notice for any material terms or pricing changes, with a right to opt out and receive a pro-rata refund?',
      zh: '关于条款/价格变更，建议约定至少提前30日书面通知且须经双方书面确认（或赋予无违约退出及按比例退款权利）。',
    },
  },
  {
    id: 'silent_auto_renewal',
    category: 'termination',
    severity: 'medium',
    weight: 9,
    patterns: [
      /\b(?:automatically\s+renew|auto-?renew(?:s|al)?)\b[^.\n]{0,120}\b(?:unless\s+(?:canceled|cancelled|terminated)\s+(?:at\s+least\s+)?(?:30|45|60|90)\s+days|successive\s+(?:one|1)-?\s*year|for\s+an?\s+additional\s+(?:year|12\s+months))\b/i,
      /(?:自动续约|自动续期)[^。\n]{0,60}(?:除非提前(?:30|45|60|90)[日天]|顺延一年|自动延续)/u,
    ],
    title: {
      en: 'Silent Auto-Renewal With Long Cancellation Window',
      zh: '静默自动续约与长提前取消窗口',
    },
    explanation: {
      en: 'Automatic annual renewal requiring 60–90 days’ advance cancellation notice frequently traps small businesses into unwanted multi-year renewals.',
      zh: '要求提前60-90天书面通知否则自动按年续约的条款，极易导致团队错过窗口而被迫续费一整年。',
    },
    redline: {
      en: 'This Agreement shall not automatically renew unless Customer affirms renewal in writing; or, if auto-renewal applies, Provider must send an explicit email reminder at least 30 days before renewal and Customer may cancel up to 5 days prior.',
      zh: '本协议到期后不自动续约，需经双方书面确认后续期；如采用自动续期，服务方须至少提前30日发送邮件提醒，且客户在到期前5日内均可随时取消。',
    },
    negotiationEmail: {
      en: 'We do not accept silent auto-renewals with 60–90 day lock-in windows. Could we switch to explicit opt-in renewal or a 30-day advance reminder with cancellation up to 5 days before renewal?',
      zh: '我们不接受静默按年自动续约，能否调整为到期书面确认续签，或约定续费前30天邮件提醒且到期前5天可随时取消？',
    },
  },
  {
    id: 'foreign_arbitration_or_jury_waiver',
    category: 'disputes',
    severity: 'medium',
    weight: 9,
    patterns: [
      /\bwaiv(?:e|es|ing)\b[^.\n]{0,60}\b(?:right\s+to\s+a\s+jury\s+trial|class\s+action|participate\s+in\s+a\s+class)\b/i,
      /\b(?:mandatory|binding)\s+arbitration\b[^.\n]{0,80}\b(?:singapore|london|zurich|geneva|delaware|san\s+francisco|new\s+york|hong\s+kong)\b/i,
      /(?:放弃陪审团审判|放弃集体诉讼|不得提起集体诉讼)/u,
      /(?:强制仲裁|排他性仲裁)[^。\n]{0,40}(?:新加坡|伦敦|纽约|特拉华|日内瓦|境外)/u,
    ],
    title: {
      en: 'Mandatory Remote Arbitration or Jury / Class-Action Waiver',
      zh: '强制异地/境外仲裁或放弃集体诉讼权利',
    },
    explanation: {
      en: 'Expensive remote arbitration venues and class/jury waivers can make enforcing small unpaid invoices (<$25k) economically impossible for an indie developer.',
      zh: '约定高成本的境外/异地强制仲裁或放弃集体诉讼权，会使小额欠款或纠纷的维权成本远高于争议标的本身。',
    },
    redline: {
      en: 'Either party may bring claims within the jurisdictional limit in small-claims court or pursue remote online arbitration with fees borne primarily by the initiating commercial entity.',
      zh: '任何一方均有权就小额争议向被告所在地或合同履行地有管辖权的人民法院提起诉讼，或采用线上远程小额仲裁以降低维权成本。',
    },
    negotiationEmail: {
      en: 'Could we carve out small-claims court (or remote/video arbitration) for invoice collection so neither side faces disproportionate travel or filing fees?',
      zh: '关于争议解决条款，建议增加远程线上仲裁或小额诉讼例外条款，避免出现维权差旅及仲裁费用远超争议金额的情况。',
    },
  },
  {
    id: 'one_sided_governing_law_injunction',
    category: 'disputes',
    severity: 'medium',
    weight: 8,
    patterns: [
      /\binjunctive\s+relief\s+without\s+(?:the\s+necessity\s+of\s+)?(?:posting\s+(?:a\s+)?)?bond\b/i,
      /\bsole\s+and\s+exclusive\s+jurisdiction\b[^.\n]{0,80}\b(?:client|company)(?:'s)?\b/i,
      /(?:无需提供担保|免于提供担保)[^。\n]{0,30}(?:禁令|财产保全|行为保全)/u,
      /(?:仅由|专属)[^。\n]{0,20}(?:甲方所在地|发包方所在地)[^。\n]{0,20}(?:法院管辖|仲裁)/u,
    ],
    title: {
      en: 'One-Sided Injunctive Relief Without Bond / Exclusive Counterparty Venue',
      zh: '单方免担保禁令或仅限甲方所在地专属管辖',
    },
    explanation: {
      en: 'Granting only the counterparty bond-free injunctions or exclusive home-court jurisdiction creates litigation asymmetry.',
      zh: '仅赋予甲方免担保申请禁令/保全或专属甲方所在地法院管辖，会在发生争议时造成明显的诉讼不对等。',
    },
    redline: {
      en: 'Any right to seek equitable or injunctive relief shall be mutual, and venue shall be the courts of the defendant’s principal place of business (or a mutually agreed neutral venue).',
      zh: '任何一方申请临时禁令或保全救济的权利应双方对等；争议由被告住所地或合同实际履行地有管辖权的法院管辖。',
    },
    negotiationEmail: {
      en: 'Could we make the equitable/injunctive relief clause mutual rather than one-sided?',
      zh: '建议将临时禁令/保全条款与管辖权条款调整为双方对等（或约定被告住所地管辖）。',
    },
  },
  {
    id: 'unlimited_revisions_scope_creep',
    category: 'scope',
    severity: 'medium',
    weight: 10,
    patterns: [
      /\b(?:unlimited\s+revisions?|revise\s+(?:the\s+deliverables?\s+)?until\s+(?:client|company)(?:'s)?\s+sole\s+satisfaction|at\s+no\s+additional\s+cost[^.\n]{0,60}(?:changes|revisions|modifications))\b/i,
      /(?:无限次修改|不限次数修改|直至甲方(?:完全)?满意为止|免费无限次调整|所有需求变更均不再额外收费)/u,
    ],
    title: {
      en: 'Unlimited Revisions / Subjective "Sole Satisfaction" Acceptance',
      zh: '无限次免费修改或“直至甲方满意为止”的主观验收标准',
    },
    explanation: {
      en: 'Uncapped revisions and subjective "sole satisfaction" criteria allow indefinite scope creep and can delay milestone sign-off and payment forever.',
      zh: '“无限次修改”或以主观“完全满意”作为验收付款条件，极易引发无休止的需求蔓延并导致验收款被无限期拖延。',
    },
    redline: {
      en: 'Each milestone includes up to two (2) consolidated rounds of revisions against the written specification in Exhibit A. Deliverables are deemed accepted if Client does not report objective, written non-conformities within 5 business days of delivery. Additional changes are billed via written Change Order.',
      zh: '每个里程碑包含最多2轮基于书面需求规格说明书的集中修改；交付后5个工作日内甲方未书面提出客观不符合项的，视为验收通过。超出范围的变更通过书面变更单另行计费。',
    },
    negotiationEmail: {
      en: 'To keep our timeline predictable, could we specify 2 included revision rounds against the written spec plus a 5-business-day acceptance window, with extra scope handled via a simple Change Order?',
      zh: '为保证排期可控，建议明确每个阶段包含2轮基于书面需求的集中修改，交付后5个工作日内未提客观异议即视为验收通过，额外需求通过变更单结算。',
    },
  },
  {
    id: 'broad_non_solicitation',
    category: 'restrictions',
    severity: 'medium',
    weight: 8,
    patterns: [
      /\bnon-?solicitation\b[^.\n]{0,120}\b(?:24|36|48|two|three|four)\s+(?:months?|years?)\b/i,
      /\b(?:24|36|48|two|three|four)[-\s]+(?:months?|years?)\s+non-?solicitation\b/i,
      /\b(?:shall\s+not|not)\s+solicit\b[^.\n]{0,100}\b(?:any\s+(?:actual\s+or\s+)?prospective\s+(?:customer|client)|(?:24|36|two|three)\s+(?:months?|years?))\b/i,
      /(?:禁止招揽|不得招揽|不得接触)[^。\n]{0,50}(?:24个月|36个月|两年|三年|任何潜在客户|所有客户)/u,
    ],
    title: {
      en: 'Overbroad or Multi-Year Non-Solicitation (24+ Months / Prospective Clients)',
      zh: '过长或过宽的禁止招揽条款（2年以上或含潜在客户）',
    },
    explanation: {
      en: 'Prohibiting contact with unnamed "prospective clients" for 2–3 years makes it impossible to know whom you are barred from working with.',
      zh: '限制2至3年内不得接触甲方“任何客户及潜在客户”，且未限定为实际直接对接人员，会导致你在不知情的情况下被动违约。',
    },
    redline: {
      en: 'For 12 months following completion of the SOW, Contractor will not directly solicit for employment any Client employee with whom Contractor had direct material contact during the engagement; general job postings and unsolicited inbound inquiries are excluded.',
      zh: '本合同终止后12个月内，乙方不得主动挖角本项目期间直接对接的甲方核心在职人员；对方主动通过公开渠道应聘或一般性商业合作不受此限。',
    },
    negotiationEmail: {
      en: 'Could we narrow the non-solicitation clause to 12 months and limit it to personnel I directly worked with (excluding general inbound inquiries and unnamed prospects)?',
      zh: '建议将禁止招揽条款收窄为12个月，且仅限于本项目期间直接对接的在职人员，排除公开招聘及未列名潜在客户。',
    },
  },
  {
    id: 'strict_confidentiality_no_exclusions',
    category: 'confidentiality',
    severity: 'info',
    weight: 5,
    patterns: [
      /\b(?:perpetual\s+confidentiality|confidential\s+(?:information\s+)?(?:in\s+perpetuity|forever|indefinitely))\b/i,
      /(?:保密义务永久有效|无限期保密|永久承担保密义务)/u,
    ],
    title: {
      en: 'Perpetual Confidentiality Without Standard Time Limit',
      zh: '永久保密义务（无合理期限）',
    },
    explanation: {
      en: 'Perpetual confidentiality for non-trade-secret business information creates indefinite compliance overhead; standard NDAs cap ordinary confidential info at 2–3 years with standard public/independent-development exclusions.',
      zh: '对非商业秘密的一般信息约定永久保密会带来无限期合规负担，常规实务为合同终止后2–3年（商业秘密除外）并保留公开信息及独立研发例外。',
    },
    redline: {
      en: 'Confidentiality obligations survive for three (3) years after termination (and for trade secrets, so long as they remain trade secrets under law), excluding information that is public, independently developed, or required to be disclosed by law.',
      zh: '保密义务自本协议终止后存续3年（法定商业秘密除外），且不适用于已公开信息、乙方独立研发成果或依法律/监管要求必须披露的信息。',
    },
    negotiationEmail: {
      en: 'Could we set a standard 3-year survival period on ordinary confidential information (keeping trade secrets protected as long as they remain trade secrets) with standard public/independent-development carve-outs?',
      zh: '建议将一般保密信息的保密期限明确为合同终止后3年（商业秘密按法定存续），并补充已公开信息与独立开发例外条款。',
    },
  },
  {
    id: 'missing_liability_cap',
    category: 'liability',
    severity: 'medium',
    weight: 8,
    structural: true,
    check(text, matchedRuleIds) {
      if (matchedRuleIds.has('unlimited_liability')) return null;
      const mentionsLiability =
        /\b(?:indemnif(?:y|ication)|liability|liable\s+for\s+damages)\b|赔偿责任|承担赔偿|违约责任/i.exec(
          text
        );
      if (!mentionsLiability) return null;
      const hasCap =
        /\b(?:aggregate\s+liability\s+shall\s+not\s+exceed|liability\s+(?:is\s+)?(?:capped|limited)\s+(?:at|to)|maximum\s+liability\s+shall\s+not\s+exceed)\b|赔偿(?:责任)?总额不超过|责任上限为|累计赔偿不超过/i.test(
          text
        );
      if (hasCap) return null;
      return { index: mentionsLiability.index, phrase: mentionsLiability[0] };
    },
    title: {
      en: 'Missing Explicit Liability Cap',
      zh: '提及赔偿责任但缺少明确的责任上限条款',
    },
    explanation: {
      en: 'This contract imposes liability or indemnification duties without stating a maximum dollar cap (typically 1x fees paid in the prior 12 months).',
      zh: '合同中约定了赔偿或违约责任，但通篇未约定累计赔偿上限（行业惯例为合同已支付费用总额的1倍）。',
    },
    redline: {
      en: 'Limitation of Liability: In no event shall either party’s aggregate liability under this Agreement exceed the total fees actually paid under the applicable SOW during the twelve (12) months preceding the claim.',
      zh: '责任上限：在任何情况下，任何一方因本合同产生的累计赔偿总额均不超过索赔发生前12个月内本合同项下实际已支付的服务费用总额。',
    },
    negotiationEmail: {
      en: 'Noticeably, the agreement mentions liability/indemnification without a cap. Could we add a standard mutual liability cap equal to the fees paid under this contract?',
      zh: '注意到合同约定了赔偿责任但缺少金额封顶条款，建议补充双方对等的责任上限条款（以本合同实际已支付费用为限）。',
    },
  },
  {
    id: 'missing_late_fee_or_kill_fee',
    category: 'payment',
    severity: 'info',
    weight: 5,
    structural: true,
    check(text, matchedRuleIds) {
      if (matchedRuleIds.has('termination_without_notice_or_kill_fee'))
        return null;
      const mentionsPayment =
        /\b(?:invoice|milestone\s+payment|retainer|consulting\s+fees?|service\s+fees?)\b|服务费|里程碑付款|发票|结算款/i.exec(
          text
        );
      if (!mentionsPayment) return null;
      const hasLateFee =
        /\b(?:late\s+fee|past-?due\s+(?:balances?|amounts?)\s+accrue\s+interest|interest\s+at\s+\d+(?:\.\d+)?%)\b|逾期违约金|滞纳金|逾期利息/i.test(
          text
        );
      const hasKillFee =
        /\b(?:kill\s+fee|cancellation\s+fee|termination\s+fee)\b|解约金|终止补偿|档期补偿/i.test(
          text
        );
      if (hasLateFee && hasKillFee) return null;
      return { index: mentionsPayment.index, phrase: mentionsPayment[0] };
    },
    title: {
      en: 'Missing Late-Payment Interest or Cancellation Kill-Fee Protection',
      zh: '缺少逾期违约金或提前终止解约补偿（Kill Fee）保护',
    },
    explanation: {
      en: 'Service agreements without a late-payment interest clause or cancellation kill fee leave freelancers unprotected against slow payers and last-minute project cancellations.',
      zh: '服务/外包合同中如未写明逾期付款违约金或甲方无故取消项目时的档期补偿金（Kill Fee），遇到拖延付款或中途砍单时缺乏约束力。',
    },
    redline: {
      en: 'Overdue invoices accrue interest at 1.5% per month and Contractor may pause deliverables after 10 days past due. If Client cancels mid-milestone without cause, Client pays for work completed plus a 25% kill fee on the remaining milestone balance.',
      zh: '甲方逾期付款的，按每日0.05%计收逾期违约金且逾期满10日乙方有权暂停交付；若甲方无过错中途取消项目，应结清已完成工作量并支付未完成里程碑25%的档期补偿金。',
    },
    negotiationEmail: {
      en: 'Could we add standard late-payment interest (1.5%/mo) and a 25% kill fee on active milestones if the project is cancelled mid-stream?',
      zh: '建议在付款条款中补充逾期违约金（按月1.5%或每日0.05%）以及项目中途无故取消时25%的档期补偿条款。',
    },
  },
];

function computeLineIndex(text, charIndex) {
  const safeIndex = Math.max(0, Math.min(charIndex, text.length));
  let line = 1;
  for (let i = 0; i < safeIndex; i += 1) {
    if (text.charCodeAt(i) === 10) line += 1;
  }
  return line;
}

function extractExcerpt(lines, lineNumber) {
  const idx = Math.max(0, Math.min(lineNumber - 1, lines.length - 1));
  const raw = (lines[idx] ?? '').trim();
  if (raw.length <= 260) return raw;
  return `${raw.slice(0, 257)}...`;
}

export function detectLanguage(text) {
  if (typeof text !== 'string' || !text.trim()) return 'en';
  const cjk = (text.match(/[\u4e00-\u9fff]/gu) ?? []).length;
  return cjk >= 12 ? 'zh' : 'en';
}

export function listRiskRules(lang = 'en') {
  const locale = lang === 'zh' ? 'zh' : 'en';
  return RISK_RULES.map((rule) => ({
    id: rule.id,
    category: rule.category,
    severity: rule.severity,
    weight: rule.weight,
    structural: Boolean(rule.structural),
    title: rule.title[locale],
    explanation: rule.explanation[locale],
  }));
}

export function getRuleById(ruleId) {
  return RISK_RULES.find((r) => r.id === ruleId) ?? null;
}

export function generateRedlineTemplate(ruleId, lang = 'en') {
  const locale = lang === 'zh' ? 'zh' : 'en';
  const rule = getRuleById(ruleId);
  if (!rule) return null;
  return {
    ruleId: rule.id,
    category: rule.category,
    severity: rule.severity,
    title: rule.title[locale],
    redline: rule.redline[locale],
    negotiationEmail: rule.negotiationEmail[locale],
    disclaimer: DISCLAIMER[locale],
  };
}

/**
 * Deterministically analyze a contract or ToS text.
 * @param {string} rawText
 * @param {{ lang?: 'en' | 'zh' | 'auto' }} [options]
 */
export function analyzeContract(rawText, options = {}) {
  if (typeof rawText !== 'string') {
    throw new TypeError('Contract text must be a string.');
  }
  const normalized = rawText.replace(/\r\n?/g, '\n');
  const trimmed = normalized.trim();
  const lang =
    options.lang === 'zh' || options.lang === 'en'
      ? options.lang
      : detectLanguage(normalized);

  const lines = normalized.split('\n');
  if (!trimmed) {
    return {
      version: ANALYZER_VERSION,
      lang,
      disclaimer: DISCLAIMER[lang],
      stats: {
        characters: 0,
        lines: 0,
        words: 0,
        rulesEvaluated: RISK_RULES.length,
      },
      score: 0,
      grade: 'low',
      counts: { high: 0, medium: 0, info: 0, total: 0 },
      findings: [],
      categories: {},
    };
  }

  const findings = [];
  const matchedRuleIds = new Set();

  // Pass 1: pattern-based clause rules
  for (const rule of RISK_RULES) {
    if (rule.structural) continue;
    let bestMatch = null;
    for (const pattern of rule.patterns) {
      const m = pattern.exec(normalized);
      if (m && (bestMatch === null || m.index < bestMatch.index)) {
        bestMatch = m;
      }
    }
    if (bestMatch) {
      matchedRuleIds.add(rule.id);
      const startLine = computeLineIndex(normalized, bestMatch.index);
      const endLine = computeLineIndex(
        normalized,
        bestMatch.index + Math.max(0, bestMatch[0].length - 1)
      );
      findings.push({
        id: rule.id,
        category: rule.category,
        severity: rule.severity,
        weight: rule.weight,
        title: rule.title[lang],
        titleEn: rule.title.en,
        titleZh: rule.title.zh,
        explanation: rule.explanation[lang],
        matchedLine: startLine,
        lineRange: { start: startLine, end: endLine },
        matchedPhrase: bestMatch[0].trim().slice(0, 180),
        excerpt: extractExcerpt(lines, startLine),
        redline: rule.redline[lang],
        negotiationEmail: rule.negotiationEmail[lang],
      });
    }
  }

  // Pass 2: structural omission rules
  for (const rule of RISK_RULES) {
    if (!rule.structural) continue;
    const hit = rule.check(normalized, matchedRuleIds);
    if (hit) {
      matchedRuleIds.add(rule.id);
      const startLine = computeLineIndex(normalized, hit.index);
      findings.push({
        id: rule.id,
        category: rule.category,
        severity: rule.severity,
        weight: rule.weight,
        title: rule.title[lang],
        titleEn: rule.title.en,
        titleZh: rule.title.zh,
        explanation: rule.explanation[lang],
        matchedLine: startLine,
        lineRange: { start: startLine, end: startLine },
        matchedPhrase: hit.phrase,
        excerpt: extractExcerpt(lines, startLine),
        redline: rule.redline[lang],
        negotiationEmail: rule.negotiationEmail[lang],
      });
    }
  }

  findings.sort(
    (a, b) =>
      SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity] ||
      a.matchedLine - b.matchedLine ||
      a.id.localeCompare(b.id)
  );

  const rawScore = findings.reduce((sum, item) => sum + item.weight, 0);
  const score = Math.min(100, rawScore);
  const grade =
    score >= 70
      ? 'critical'
      : score >= 40
        ? 'high'
        : score >= 15
          ? 'moderate'
          : 'low';

  const counts = { high: 0, medium: 0, info: 0, total: findings.length };
  const categories = {};
  for (const item of findings) {
    counts[item.severity] += 1;
    categories[item.category] = (categories[item.category] ?? 0) + 1;
  }

  const words = trimmed.split(/\s+/).filter(Boolean).length;

  return {
    version: ANALYZER_VERSION,
    lang,
    disclaimer: DISCLAIMER[lang],
    stats: {
      characters: trimmed.length,
      lines: lines.length,
      words,
      rulesEvaluated: RISK_RULES.length,
    },
    score,
    grade,
    counts,
    findings,
    categories,
  };
}

export function generateNegotiationEmail(audit, lang = audit.lang) {
  const locale = lang === 'zh' ? 'zh' : 'en';
  const priority = audit.findings.filter((f) => f.severity !== 'info');
  if (priority.length === 0) {
    return locale === 'zh'
      ? '您好：\n\n我已审阅本协议，整体条款较为平衡清晰，无明显高风险项。确认无误后即可推进签署。\n\n此致\n[您的署名]'
      : 'Hi [Client Name],\n\nI have reviewed the agreement and the terms look well-balanced overall with no major red flags. Happy to proceed to signature.\n\nBest regards,\n[Your Name]';
  }

  if (locale === 'zh') {
    const bullets = priority
      .map(
        (f, idx) =>
          `${idx + 1}. 【${f.titleZh}】（第 ${f.matchedLine} 行）：${f.negotiationEmail}`
      )
      .join('\n');
    return `您好 [甲方联系人]：\n\n感谢发来合同草案！我已仔细审阅，非常期待推进本次合作。为确保双方权责清晰、项目顺利交付，以下 ${priority.length} 处条款希望能微调为行业常见对等版本：\n\n${bullets}\n\n以上均为常规风控微调，不影响交付范围与排期。如您方便，我可以直接在文档中以修订模式标出供贵方确认。\n\n期待您的回复！\n[您的署名]`;
  }

  const bullets = priority
    .map(
      (f, idx) =>
        `${idx + 1}. ${f.titleEn} (Line ${f.matchedLine}): ${f.negotiationEmail}`
    )
    .join('\n');
  return `Hi [Client Name],\n\nThank you for sending over the draft agreement—I am excited to get started. Before signing, there are ${priority.length} standard risk-allocation items I would love to align with typical independent-contractor terms:\n\n${bullets}\n\nNone of these affect the project deliverables or timeline. Happy to drop clean redlines into the doc if that makes review faster.\n\nBest regards,\n[Your Name]`;
}

export function formatMarkdownReport(audit, lang = audit.lang) {
  const locale = lang === 'zh' ? 'zh' : 'en';
  const heading =
    locale === 'zh'
      ? '# ContractLens 合同风险审计报告'
      : '# ContractLens Contract Risk Audit Report';
  const summaryLines =
    locale === 'zh'
      ? [
          `- **综合风险评分**：${audit.score} / 100（等级：\`${audit.grade.toUpperCase()}\`）`,
          `- **命中风险项**：高危 ${audit.counts.high} · 中危 ${audit.counts.medium} · 提示 ${audit.counts.info}（共 ${audit.counts.total} 项 / 共检测 ${audit.stats.rulesEvaluated} 条规则）`,
          `- **文档规模**：${audit.stats.lines} 行 · ${audit.stats.characters} 字符`,
        ]
      : [
          `- **Risk Score**: ${audit.score} / 100 (Grade: \`${audit.grade.toUpperCase()}\`)`,
          `- **Findings**: ${audit.counts.high} High · ${audit.counts.medium} Medium · ${audit.counts.info} Info (${audit.counts.total} total across ${audit.stats.rulesEvaluated} rules)`,
          `- **Document Size**: ${audit.stats.lines} lines · ${audit.stats.words} words · ${audit.stats.characters} chars`,
        ];

  const findingSections =
    audit.findings.length === 0
      ? [
          locale === 'zh'
            ? '\n## 审计结果\n\n未检测到明显高危或中危合同陷阱条款。'
            : '\n## Findings\n\nNo high- or medium-severity contract red flags detected.',
        ]
      : audit.findings.map((f, idx) =>
          locale === 'zh'
            ? [
                `\n### ${idx + 1}. [${f.severity.toUpperCase()}] ${f.title}（第 ${f.matchedLine} 行）`,
                `- **规则 ID**：\`${f.id}\` · **类别**：\`${f.category}\``,
                `- **原文摘录**：> ${f.excerpt}`,
                `- **风险说明**：${f.explanation}`,
                `- **建议替换条款（Redline）**：\n  > ${f.redline}`,
              ].join('\n')
            : [
                `\n### ${idx + 1}. [${f.severity.toUpperCase()}] ${f.title} (Line ${f.matchedLine})`,
                `- **Rule**: \`${f.id}\` · **Category**: \`${f.category}\``,
                `- **Matched Excerpt**: > ${f.excerpt}`,
                `- **Why It Matters**: ${f.explanation}`,
                `- **Suggested Redline**:\n  > ${f.redline}`,
              ].join('\n')
        );

  const emailBlock = generateNegotiationEmail(audit, locale);
  const emailHeading =
    locale === 'zh'
      ? '\n## 建议谈判沟通邮件模板\n\n```text\n'
      : '\n## Suggested Negotiation Email\n\n```text\n';

  return [
    heading,
    '',
    `> ${DISCLAIMER[locale]}`,
    '',
    ...summaryLines,
    ...findingSections,
    `${emailHeading}${emailBlock}\n\`\`\``,
    '',
  ].join('\n');
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function formatPrintableHtmlReport(audit, lang = audit.lang) {
  const locale = lang === 'zh' ? 'zh' : 'en';
  const title =
    locale === 'zh'
      ? 'ContractLens 合同风险审计报告'
      : 'ContractLens Contract Risk Audit Report';
  const cards =
    audit.findings.length === 0
      ? `<p>${escapeHtml(
          locale === 'zh'
            ? '未检测到高危或中危陷阱条款。'
            : 'No high- or medium-severity red flags detected.'
        )}</p>`
      : audit.findings
          .map(
            (f, idx) => `
      <section class="finding sev-${escapeHtml(f.severity)}">
        <h3>${idx + 1}. [${escapeHtml(f.severity.toUpperCase())}] ${escapeHtml(f.title)} — ${locale === 'zh' ? `第 ${f.matchedLine} 行` : `Line ${f.matchedLine}`}</h3>
        <p class="meta">Rule: <code>${escapeHtml(f.id)}</code> · Category: <code>${escapeHtml(f.category)}</code></p>
        <blockquote>${escapeHtml(f.excerpt)}</blockquote>
        <p>${escapeHtml(f.explanation)}</p>
        <div class="redline"><strong>${locale === 'zh' ? '建议替换条款' : 'Suggested Redline'}:</strong> ${escapeHtml(f.redline)}</div>
      </section>`
          )
          .join('\n');

  return `<!doctype html>
<html lang="${locale === 'zh' ? 'zh-CN' : 'en'}">
<head>
<meta charset="utf-8">
<title>${escapeHtml(title)}</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; max-width: 860px; margin: 24px auto; padding: 0 20px; line-height: 1.55; }
  header { border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 18px; }
  .disclaimer { background: #fef3c7; border-left: 4px solid #d97706; padding: 10px 14px; font-size: 0.92rem; margin: 14px 0; }
  .summary { display: flex; gap: 16px; flex-wrap: wrap; margin: 16px 0; }
  .pill { background: #f1f5f9; padding: 8px 14px; border-radius: 8px; font-weight: 600; }
  .finding { border: 1px solid #cbd5e1; border-left: 5px solid #64748b; border-radius: 8px; padding: 14px; margin: 14px 0; break-inside: avoid; }
  .sev-high { border-left-color: #dc2626; }
  .sev-medium { border-left-color: #d97706; }
  .sev-info { border-left-color: #2563eb; }
  blockquote { margin: 8px 0; padding: 8px 12px; background: #f8fafc; border-left: 3px solid #94a3b8; font-family: ui-monospace, SFMono-Regular, monospace; font-size: 0.9rem; }
  .redline { background: #ecfdf5; border: 1px solid #a7f3d0; padding: 10px 12px; border-radius: 6px; margin-top: 8px; }
  pre { background: #f8fafc; border: 1px solid #e2e8f0; padding: 12px; border-radius: 6px; white-space: pre-wrap; font-size: 0.9rem; }
</style>
</head>
<body>
  <header>
    <h1>${escapeHtml(title)}</h1>
    <div class="summary">
      <span class="pill">Score: ${audit.score}/100 (${escapeHtml(audit.grade.toUpperCase())})</span>
      <span class="pill">High: ${audit.counts.high}</span>
      <span class="pill">Medium: ${audit.counts.medium}</span>
      <span class="pill">Info: ${audit.counts.info}</span>
    </div>
  </header>
  <div class="disclaimer">${escapeHtml(DISCLAIMER[locale])}</div>
  ${cards}
  <h2>${locale === 'zh' ? '谈判沟通邮件模板' : 'Negotiation Email Template'}</h2>
  <pre>${escapeHtml(generateNegotiationEmail(audit, locale))}</pre>
</body>
</html>`;
}
