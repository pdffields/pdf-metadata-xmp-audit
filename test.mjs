import assert from 'node:assert/strict';
import { auditPdfMetadata } from './cli.mjs';

const leaky = new TextEncoder().encode(
	'%PDF-1.7\n1 0 obj << /Title (Draft Bid) /Author (jdoe) /Creator (Microsoft Word) /Producer (macOS Quartz) >> endobj\n' +
	'<x:xmpmeta><xmp:CreatorTool>Word 16</xmp:CreatorTool><dc:creator><rdf:Seq><rdf:li>Jane Doe</rdf:li></rdf:Seq></dc:creator></x:xmpmeta>\n%%EOF\n%%EOF'
);
const r1 = auditPdfMetadata(leaky, 'leaky.pdf');
assert.equal(r1.info.Author, 'jdoe');
assert.equal(r1.hasXmpStream, true);
assert.equal(r1.xmpAuthor, 'Jane Doe');
assert.equal(r1.eofRevisions, 2);
assert.equal(r1.cleanForExternalShare, false);

const clean = new TextEncoder().encode('%PDF-1.7\n1 0 obj << /Type /Catalog >> endobj\n%%EOF');
const r2 = auditPdfMetadata(clean, 'clean.pdf');
assert.equal(r2.cleanForExternalShare, true);
assert.equal(r2.exposedFieldCount, 0);

assert.throws(() => auditPdfMetadata(new Uint8Array([0, 1, 2]), 'bad.pdf'), /%PDF-/);
console.log('ALL 3 TESTS PASSED: pdf-metadata-xmp-audit');
