/**
 * ContractLens Read-Only Site Actions (Open Agentic Web MVP Profile 0.3).
 * Exposes strictly read-only deterministic tools safe for local and peer invocation.
 */

import {
  analyzeContract,
  generateRedlineTemplate,
  listRiskRules,
} from './analyzer.mjs';

export const READ_ONLY_ACTIONS = Object.freeze([
  'audit_clause_text',
  'list_risk_rules',
  'generate_redline_template',
]);

const MAX_CLAUSE_CHARS = 200_000;

export function audit_clause_text(params = {}) {
  if (!params || typeof params !== 'object' || Array.isArray(params)) {
    throw new TypeError('Parameters must be a plain object.');
  }
  const text = params.text;
  if (typeof text !== 'string' || !text.trim()) {
    throw new TypeError('Parameter "text" must be a non-empty string.');
  }
  if (text.length > MAX_CLAUSE_CHARS) {
    throw new RangeError(
      `Contract text exceeds maximum length (${MAX_CLAUSE_CHARS} chars).`
    );
  }
  const lang =
    params.lang === 'en' || params.lang === 'zh' || params.lang === 'auto'
      ? params.lang
      : 'auto';
  return analyzeContract(text, { lang });
}

export function list_risk_rules(params = {}) {
  const lang = params && params.lang === 'zh' ? 'zh' : 'en';
  const rules = listRiskRules(lang);
  return {
    lang,
    count: rules.length,
    rules,
  };
}

export function generate_redline_template(params = {}) {
  if (!params || typeof params !== 'object' || Array.isArray(params)) {
    throw new TypeError('Parameters must be a plain object.');
  }
  const ruleId = params.ruleId;
  if (typeof ruleId !== 'string' || !ruleId.trim()) {
    throw new TypeError('Parameter "ruleId" must be a non-empty string.');
  }
  const lang = params.lang === 'zh' ? 'zh' : 'en';
  const tpl = generateRedlineTemplate(ruleId.trim(), lang);
  if (!tpl) {
    throw new Error(`Unknown risk ruleId: ${ruleId}`);
  }
  return tpl;
}

const ACTION_MAP = Object.freeze({
  audit_clause_text,
  list_risk_rules,
  generate_redline_template,
  website_audit_clause_text: audit_clause_text,
  website_list_risk_rules: list_risk_rules,
  website_generate_redline_template: generate_redline_template,
});

export const BRIDGE_ACTIONS = Object.freeze({
  audit_clause_text: {
    readOnly: true,
    callerOrigins: ['*'],
    handler: audit_clause_text,
  },
  list_risk_rules: {
    readOnly: true,
    callerOrigins: ['*'],
    handler: list_risk_rules,
  },
  generate_redline_template: {
    readOnly: true,
    callerOrigins: ['*'],
    handler: generate_redline_template,
  },
});

export function invokeSiteAction(actionName, params = {}) {
  if (
    typeof actionName !== 'string' ||
    !Object.prototype.hasOwnProperty.call(ACTION_MAP, actionName)
  ) {
    throw new Error(`Action not permitted or unknown: ${String(actionName)}`);
  }
  return ACTION_MAP[actionName](params);
}
