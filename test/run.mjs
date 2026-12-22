import assert from 'node:assert/strict';
import { auditPdfJavaScript } from '../lib.mjs';

const cleanPdf = Buffer.from(`%PDF-1.7
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] >> endobj
%%EOF`, 'latin1');

const riskyPdf = Buffer.from(`%PDF-1.7
1 0 obj << /Type /Catalog /Pages 2 0 R /OpenAction 4 0 R /Names << /JavaScript 5 0 R >> >> endobj
4 0 obj << /S /JavaScript /JS (app.alert('hi')) >> endobj
5 0 obj << /Names [(init) 4 0 R] >> endobj
6 0 obj << /Type /Annot /AA << /E << /S /SubmitForm >> >> >> endobj
%%EOF`, 'latin1');

const rClean = auditPdfJavaScript(cleanPdf);
assert.equal(rClean.riskLevel, 'CLEAN');
assert.equal(rClean.highFindingCount, 0);

const rRisky = auditPdfJavaScript(riskyPdf);
assert.equal(rRisky.riskLevel, 'HIGH');
assert.equal(rRisky.triggerCounts.JavaScript, 2);
assert.equal(rRisky.triggerCounts.JS, 1);
assert.equal(rRisky.triggerCounts.OpenAction, 1);
assert.equal(rRisky.triggerCounts.AA, 1);
assert.equal(rRisky.triggerCounts.SubmitForm, 1);

assert.throws(() => auditPdfJavaScript(Buffer.from('plain text')), /Missing %PDF-/);

console.log('ALL 3 TESTS PASSED');
