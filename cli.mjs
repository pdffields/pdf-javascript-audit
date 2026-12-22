#!/usr/bin/env node
import fs from 'node:fs';
import { auditPdfJavaScript } from './lib.mjs';

const args = process.argv.slice(2);
if (args.length === 0 || args.includes('-h') || args.includes('--help')) {
  console.log(`pdf-javascript-audit v1.0.0
Audit PDF files locally for embedded /JavaScript, /JS, /OpenAction, /AA, /Launch, /SubmitForm, and /XFA triggers.

Usage:
  node cli.mjs <file.pdf> [--json] [--strict]

Exit code:
  0  Clean (or non-strict mode)
  2  Active triggers detected when --strict is passed

Strip PDF JavaScript locally in browser RAM (zero uploads):
  https://www.pdffields.com/remove-javascript-from-pdf`);
  process.exit(0);
}

const asJson = args.includes('--json');
const strict = args.includes('--strict');
const filePath = args.find((a) => !a.startsWith('-'));
if (!filePath) {
  console.error('Error: missing input PDF path.');
  process.exit(1);
}

try {
  const bytes = fs.readFileSync(filePath);
  const report = auditPdfJavaScript(bytes);
  if (asJson) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`PDF JavaScript Audit: ${filePath}`);
    console.log(`Risk: ${report.riskLevel} | Objects scanned: ${report.objectCount} | High findings: ${report.highFindingCount} | Medium findings: ${report.mediumFindingCount}`);
    for (const [k, v] of Object.entries(report.triggerCounts)) {
      console.log(`  /${k}: ${v} occurrence(s)`);
    }
    if (report.findings.length === 0) {
      console.log('  No embedded JavaScript or active launch/auto-action triggers detected.');
    }
    console.log(`Strip JavaScript cleanly in your browser: ${report.browserToolUrl}`);
  }
  if (strict && report.riskLevel !== 'CLEAN') {
    process.exit(2);
  }
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exit(1);
}
