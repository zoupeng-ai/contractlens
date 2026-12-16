// Shared public read-only bridge actions for ContractLens.
// Loaded by bridge/agent-manifest.json in the hidden action-bridge frame.
// Exposes ONLY deterministic public read-only capabilities with callerOrigins: ["*"].
// ContractLens has no write actions and never accesses private visitor state across origins.

import {
  audit_clause_text,
  generate_redline_template,
  list_risk_rules,
} from '../js/site-actions.mjs';

class BridgeActions {
  /**
   * Exact allowlisted partner origins for any restricted or non-public actions.
   */
  static CALLERS = [
    'https://zoupeng-ai.github.io',
  ];

  /**
   * Any agent site on the web, used strictly for public read-only actions that
   * return only published catalog rules/templates or pure stateless clause checks.
   */
  static EVERY_SITE = ['*'];

  static registerActions(actions) {
    actions.register(BridgeActions.listRiskRulesAction());
    actions.register(BridgeActions.generateRedlineTemplateAction());
    actions.register(BridgeActions.auditClauseTextAction());
  }

  static listRiskRulesAction() {
    return {
      name: 'list_risk_rules',
      description: 'Read ContractLens public bilingual (EN/ZH) catalog of 18 deterministic contract risk rules, categories, and severities. Changes nothing.',
      effect: 'read',
      availability: 'bridge',
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          lang: {
            type: 'string',
            enum: ['en', 'zh'],
            description: 'Language for rule labels and summaries (en or zh). Defaults to en.',
          },
        },
      },
      execute: list_risk_rules,
    };
  }

  static generateRedlineTemplateAction() {
    return {
      name: 'generate_redline_template',
      description: 'Read a public balanced replacement redline clause template (EN/ZH) for a ContractLens risk rule ID. Changes nothing.',
      effect: 'read',
      availability: 'bridge',
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: 'object',
        additionalProperties: false,
        required: ['ruleId'],
        properties: {
          ruleId: {
            type: 'string',
            description: 'Rule ID returned by list_risk_rules or audit_clause_text.',
          },
          lang: {
            type: 'string',
            enum: ['en', 'zh'],
            description: 'Language for the redline template (en or zh). Defaults to en.',
          },
        },
      },
      execute: generate_redline_template,
    };
  }

  static auditClauseTextAction() {
    return {
      name: 'audit_clause_text',
      description: 'Run a stateless deterministic read-only clause risk audit on caller-supplied contract text (EN/ZH) and return line-cited findings and score. Reads no visitor page state and changes nothing.',
      effect: 'read',
      availability: 'bridge',
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: 'object',
        additionalProperties: false,
        required: ['text'],
        properties: {
          text: {
            type: 'string',
            maxLength: 200000,
            description: 'Plain contract or ToS clause text to audit.',
          },
          lang: {
            type: 'string',
            enum: ['auto', 'en', 'zh'],
            description: 'Language mode (auto, en, or zh). Defaults to auto.',
          },
        },
      },
      execute: audit_clause_text,
    };
  }
}

export { BridgeActions };
export const registerActions = BridgeActions.registerActions;
