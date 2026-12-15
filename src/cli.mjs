#!/usr/bin/env node
/**
 * ContractLens CLI — Offline Bilingual (EN/ZH) Contract & ToS Red-Flag Auditor.
 * Zero runtime dependencies.
 *
 * Usage:
 *   node src/cli.mjs audit <file.txt|md> [--lang en|zh|auto] [--json] [--md] [--fail-on high|medium]
 *   node src/cli.mjs rules [--lang en|zh] [--json]
 *   node src/cli.mjs sample <us_freelance_msa|cn_outsourcing_trap|saas_enterprise_tos|clean_balanced> [--lang en|zh] [--json] [--md]
 */

import { readFileSync } from 'node:fs';
import {
  ANALYZER_VERSION,
  analyzeContract,
  formatMarkdownReport,
  listRiskRules,
} from '../docs/js/analyzer.mjs';
import { SAMPLE_CONTRACTS } from '../docs/js/samples.mjs';

const HELP = `ContractLens v${ANALYZER_VERSION} — Offline Bilingual Contract & ToS Red-Flag Auditor

Usage:
  contractlens audit <file.txt|md> [--lang en|zh|auto] [--json] [--md] [--fail-on high|medium]
  contractlens rules [--lang en|zh] [--json]
  contractlens sample <id> [--lang en|zh|auto] [--json] [--md]

Sample IDs:
  us_freelance_msa | cn_outsourcing_trap | saas_enterprise_tos | clean_balanced
`;

function parseArgs(argv) {
  const positionals = [];
  const flags = {
    lang: 'auto',
    json: false,
    md: false,
    failOn: null,
    help: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') {
      flags.help = true;
    } else if (arg === '--json') {
      flags.json = true;
    } else if (arg === '--md' || arg === '--markdown') {
      flags.md = true;
    } else if (arg === '--lang') {
      const next = argv[++i];
      if (!next || !['en', 'zh', 'auto'].includes(next)) {
        throw new Error('--lang must be one of: en, zh, auto.');
      }
      flags.lang = next;
    } else if (arg.startsWith('--lang=')) {
      const val = arg.slice('--lang='.length);
      if (!['en', 'zh', 'auto'].includes(val)) {
        throw new Error('--lang must be one of: en, zh, auto.');
      }
      flags.lang = val;
    } else if (arg === '--fail-on') {
      const next = argv[++i];
      if (!next || !['high', 'medium'].includes(next)) {
        throw new Error('--fail-on must be one of: high, medium.');
      }
      flags.failOn = next;
    } else if (arg.startsWith('--fail-on=')) {
      const val = arg.slice('--fail-on='.length);
      if (!['high', 'medium'].includes(val)) {
        throw new Error('--fail-on must be one of: high, medium.');
      }
      flags.failOn = val;
    } else if (arg.startsWith('-')) {
      throw new Error(`Unknown flag: ${arg}`);
    } else {
      positionals.push(arg);
    }
  }
  return { positionals, flags };
}

function formatTextSummary(audit) {
  const lines = [
    `ContractLens v${audit.version} (${audit.lang.toUpperCase()})`,
    `Risk Score: ${audit.score}/100 (${audit.grade.toUpperCase()}) | High: ${audit.counts.high}, Medium: ${audit.counts.medium}, Info: ${audit.counts.info}`,
    audit.disclaimer,
    '',
  ];
  if (audit.findings.length === 0) {
    lines.push('No contract red flags detected.');
  } else {
    for (const [idx, f] of audit.findings.entries()) {
      lines.push(
        `${idx + 1}. [${f.severity.toUpperCase()}] Line ${f.matchedLine} (${f.id}): ${f.title}`
      );
      lines.push(`   Excerpt : ${f.excerpt}`);
      lines.push(`   Redline : ${f.redline}`);
    }
  }
  return `${lines.join('\n')}\n`;
}

function emitAudit(audit, flags) {
  if (flags.json) {
    process.stdout.write(`${JSON.stringify(audit, null, 2)}\n`);
  } else if (flags.md) {
    process.stdout.write(formatMarkdownReport(audit, audit.lang));
  } else {
    process.stdout.write(formatTextSummary(audit));
  }

  if (flags.failOn === 'high' && audit.counts.high > 0) {
    process.exitCode = 2;
  } else if (
    flags.failOn === 'medium' &&
    (audit.counts.high > 0 || audit.counts.medium > 0)
  ) {
    process.exitCode = 2;
  }
}

function main() {
  let parsed;
  try {
    parsed = parseArgs(process.argv.slice(2));
  } catch (err) {
    process.stderr.write(
      `Error: ${err instanceof Error ? err.message : String(err)}\n`
    );
    process.exit(1);
  }

  const { positionals, flags } = parsed;
  const cmd = positionals[0];

  if (flags.help || !cmd) {
    process.stdout.write(HELP);
    process.exit(0);
  }

  if (cmd === 'rules') {
    const lang = flags.lang === 'zh' ? 'zh' : 'en';
    const rules = listRiskRules(lang);
    if (flags.json) {
      process.stdout.write(`${JSON.stringify({ lang, count: rules.length, rules }, null, 2)}\n`);
    } else {
      for (const [idx, r] of rules.entries()) {
        process.stdout.write(
          `${idx + 1}. [${r.severity.toUpperCase()}] ${r.id} (${r.category}) — ${r.title}\n`
        );
      }
    }
    return;
  }

  if (cmd === 'sample') {
    const sampleId = positionals[1] || 'us_freelance_msa';
    const sample = SAMPLE_CONTRACTS[sampleId];
    if (!sample) {
      process.stderr.write(
        `Error: Unknown sample "${sampleId}". Valid IDs: ${Object.keys(SAMPLE_CONTRACTS).join(', ')}\n`
      );
      process.exit(1);
    }
    const lang = flags.lang === 'auto' ? sample.lang : flags.lang;
    const audit = analyzeContract(sample.text, { lang });
    emitAudit(audit, flags);
    return;
  }

  if (cmd === 'audit') {
    const filePath = positionals[1];
    if (!filePath) {
      process.stderr.write('Error: Please provide a file path to audit.\n');
      process.exit(1);
    }
    let content;
    try {
      content = readFileSync(filePath, 'utf8');
    } catch (err) {
      process.stderr.write(
        `Error: Failed to read "${filePath}": ${err instanceof Error ? err.message : String(err)}\n`
      );
      process.exit(1);
    }
    const audit = analyzeContract(content, { lang: flags.lang });
    emitAudit(audit, flags);
    return;
  }

  process.stderr.write(`Error: Unknown command "${cmd}". Run --help for usage.\n`);
  process.exit(1);
}

main();
