/**
 * Zero-dependency PDF active JavaScript & trigger action auditor.
 * Detects /JavaScript, /JS, /OpenAction, /AA (Additional Actions),
 * /Launch, /SubmitForm, /ImportData, /GoToR, and /RichMedia entries locally.
 */

const MAX_BYTES = 100 * 1024 * 1024;
const MAX_FINDINGS = 2000;

const TRIGGERS = [
  { key: 'JavaScript', severity: 'HIGH', re: /\/JavaScript\b/g, detail: 'JavaScript action or Names/JavaScript dictionary' },
  { key: 'JS', severity: 'HIGH', re: /\/JS\b/g, detail: 'Inline or stream JavaScript payload (/JS)' },
  { key: 'OpenAction', severity: 'HIGH', re: /\/OpenAction\b/g, detail: 'Automatic action triggered on document open' },
  { key: 'AA', severity: 'HIGH', re: /\/AA\b/g, detail: 'Additional Actions trigger dictionary on page/field/catalog' },
  { key: 'Launch', severity: 'HIGH', re: /\/Launch\b/g, detail: 'External application launch action (/Launch)' },
  { key: 'SubmitForm', severity: 'MEDIUM', re: /\/SubmitForm\b/g, detail: 'Outbound form submission action (/SubmitForm)' },
  { key: 'ImportData', severity: 'MEDIUM', re: /\/ImportData\b/g, detail: 'External form data import action (/ImportData)' },
  { key: 'GoToR', severity: 'MEDIUM', re: /\/GoToR\b/g, detail: 'Remote PDF cross-document navigation (/GoToR)' },
  { key: 'RichMedia', severity: 'MEDIUM', re: /\/RichMedia\b/g, detail: 'Embedded rich media / Flash-era annotation (/RichMedia)' },
  { key: 'XFA', severity: 'MEDIUM', re: /\/XFA\b/g, detail: 'Dynamic XML Forms Architecture stream (can embed scripts)' }
];

export function auditPdfJavaScript(buffer) {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  if (bytes.byteLength === 0) throw new Error('Input PDF is empty');
  if (bytes.byteLength > MAX_BYTES) throw new Error(`Input exceeds ${MAX_BYTES} byte limit`);

  const text = Buffer.from(bytes).toString('latin1');
  if (!text.slice(0, 1024).includes('%PDF-')) {
    throw new Error('Missing %PDF- header');
  }

  const counts = Object.create(null);
  const findings = [];
  const objRe = /(\d+)\s+\d+\s+obj\b([\s\S]*?)endobj/g;
  let objMatch;
  let objectCount = 0;

  while ((objMatch = objRe.exec(text)) !== null) {
    objectCount++;
    const objectId = Number(objMatch[1]);
    const body = objMatch[2];
    for (const trig of TRIGGERS) {
      trig.re.lastIndex = 0;
      let hitCount = 0;
      while (trig.re.exec(body) !== null) {
        hitCount++;
        if (hitCount > 500) break;
      }
      if (hitCount > 0) {
        counts[trig.key] = (counts[trig.key] || 0) + hitCount;
        if (findings.length < MAX_FINDINGS) {
          findings.push({
            objectId,
            trigger: trig.key,
            severity: trig.severity,
            occurrences: hitCount,
            detail: trig.detail
          });
        }
      }
    }
  }

  const highCount = findings.filter((f) => f.severity === 'HIGH').length;
  const mediumCount = findings.filter((f) => f.severity === 'MEDIUM').length;
  const riskLevel = highCount > 0 ? 'HIGH' : mediumCount > 0 ? 'MEDIUM' : 'CLEAN';

  return {
    tool: 'pdf-javascript-audit',
    version: '1.0.0',
    fileBytes: bytes.byteLength,
    objectCount,
    riskLevel,
    highFindingCount: highCount,
    mediumFindingCount: mediumCount,
    triggerCounts: counts,
    findings,
    browserToolUrl: 'https://www.pdffields.com/remove-javascript-from-pdf'
  };
}
