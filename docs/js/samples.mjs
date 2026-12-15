/**
 * Built-in realistic sample contracts (3 high-risk trap contracts + 1 clean balanced benchmark).
 */

export const SAMPLE_CONTRACTS = {
  us_freelance_msa: {
    id: 'us_freelance_msa',
    lang: 'en',
    label: {
      en: 'US Freelance MSA Trap',
      zh: '美国自由职业者 MSA 陷阱范本',
    },
    text: `MASTER SERVICES AGREEMENT (DRAFT)

1. Scope and Revisions.
Contractor shall perform software engineering deliverables described in SOW-01 and shall provide unlimited revisions until Client's sole satisfaction at no additional cost for changes.

2. Payment Terms.
Client shall pay undisputed invoices within Net 90 days of receipt of invoice. All payment is strictly pay-when-paid and contingent upon Client receiving full payment from its downstream end-client.

3. Intellectual Property.
All work shall be a work made for hire upon creation regardless of payment. Contractor hereby assigns all intellectual property, including all pre-existing IP, background tools, and side projects created on or off working hours, exclusively to Client.

4. Indemnification and Liability.
Contractor shall defend, indemnify, and hold harmless Client against any and all claims, including indirect and consequential damages, with unlimited liability and without any cap on Contractor's liability.

5. Restrictive Covenants.
Contractor agrees to a 24-month non-compete prohibiting Contractor from providing services to any competitor in a similar industry worldwide, plus a 36-month non-solicitation covering any prospective customer of Client.

6. Termination & Governing Law.
Client may terminate this Agreement for convenience at any time without prior notice and with no kill fee. Client may seek injunctive relief without posting a bond in the sole and exclusive jurisdiction of Client's Delaware courts.`,
  },

  cn_outsourcing_trap: {
    id: 'cn_outsourcing_trap',
    lang: 'zh',
    label: {
      en: 'Chinese Outsourcing Agreement Trap',
      zh: '中文软件外包开发合同陷阱范本',
    },
    text: `软件委托开发服务协议（甲方模板）

第一条 交付与验收
乙方应按甲方要求完成全部软件开发工作，并配合进行无限次修改，直至甲方完全满意为止，所有需求变更均不再额外收费。

第二条 费用与结算
本合同总费用为人民币120,000元。甲方在收到发票后90日内付款，且实行背靠背付款，以甲方收到终端客户款项为前提。

第三条 知识产权归属
本协议项下全部成果自创作完成之日起无论甲方是否支付费用，知识产权归甲方所有；乙方开发过程中使用的既有知识产权、个人工具库及全部前期成果亦一并归甲方所有。

第四条 赔偿责任与保密
如因乙方原因导致任何纠纷，乙方应承担全部直接及间接损失，赔偿责任不设上限。乙方对本合同涉及的全部信息承担无限期保密义务，保密义务永久有效。

第五条 竞业限制与解约
合同终止后两年内，乙方须遵守竞业限制，不得为任何同行业企业或竞争对手提供服务，且36个月内禁止招揽或接触甲方任何潜在客户。
甲方有权随时单方解除本协议，无需提前通知且不支付任何解约金。如发生争议，仅由甲方所在地法院管辖，甲方无需提供担保即可申请禁令。`,
  },

  saas_enterprise_tos: {
    id: 'saas_enterprise_tos',
    lang: 'en',
    label: {
      en: 'SaaS Enterprise Terms of Service',
      zh: 'SaaS 企业服务条款（含 AI 训练与自动续约）',
    },
    text: `CLOUD PLATFORM ENTERPRISE TERMS OF SERVICE

1. License to User Content & AI Training.
By uploading code, documents, or prompts to the Platform, Customer grants Provider a worldwide, perpetual, irrevocable, royalty-free license to train AI and machine learning models on Customer Data and user content.

2. Subscription & Auto-Renewal.
Subscriptions automatically renew for successive one-year terms unless cancelled at least 60 days prior to the renewal date. Provider may modify these terms and pricing at any time at its sole discretion without prior notice.

3. Indemnification & Liability.
Customer agrees to indemnify and hold harmless Provider for any and all claims with uncapped indemnification and no cap on Customer liability.

4. Dispute Resolution.
Customer waives the right to a jury trial and agrees to a class action waiver. All disputes shall be resolved exclusively by mandatory binding arbitration in Singapore under perpetual confidentiality.`,
  },

  clean_balanced: {
    id: 'clean_balanced',
    lang: 'en',
    label: {
      en: 'Balanced Freelancer Agreement (Clean Benchmark)',
      zh: '对等平衡版自由职业者合同（零高危基准）',
    },
    text: `BALANCED INDEPENDENT CONTRACTOR AGREEMENT

1. Scope & Revisions.
Contractor shall deliver the milestones defined in Exhibit A. Each milestone includes up to two (2) consolidated rounds of revisions against the written specification, with a five (5) business-day acceptance window.

2. Fees, Late Fee, and Kill Fee.
Client pays a 30% upfront deposit and milestone invoices within 15 calendar days (Net 15). Past-due balances accrue interest at 1.5% per month as a late fee. Either party may terminate for convenience with 14 days' written notice; upon termination without cause by Client, Client pays for work completed plus a 25% kill fee on the active milestone.

3. Intellectual Property & AI Policy.
Upon Contractor's receipt of full payment for the applicable milestone, custom Deliverables transfer to Client. Contractor retains all Background IP and grants Client a perpetual license to any Background IP embedded in the Deliverables. Neither party may use the other's confidential materials to train AI models.

4. Mutual Limitation of Liability & Confidentiality.
Each party's aggregate liability shall not exceed the total fees actually paid under this Agreement in the preceding 12 months. Confidentiality obligations survive for three (3) years with standard public-domain and independent-development exclusions.`,
  },
};
