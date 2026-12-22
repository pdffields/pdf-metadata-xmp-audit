#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const INFO_FIELDS = ['Title', 'Author', 'Subject', 'Keywords', 'Creator', 'Producer', 'CreationDate', 'ModDate'];

function decodePdfLiteral(val) {
	return val
		.replace(/\\n/g, '\n')
		.replace(/\\r/g, '\r')
		.replace(/\\t/g, '\t')
		.replace(/\\\(/g, '(')
		.replace(/\\\)/g, ')')
		.replace(/\\\\/g, '\\')
		.trim();
}

export function auditPdfMetadata(pdfBytes, fileName = 'document.pdf') {
	const bytes = pdfBytes instanceof Uint8Array ? pdfBytes : new Uint8Array(pdfBytes);
	const raw = new TextDecoder('latin1').decode(bytes);
	if (!raw.includes('%PDF-')) throw new Error('File does not contain a %PDF- header.');

	const info = {};
	for (const key of INFO_FIELDS) {
		const re = new RegExp(`\\/${key}\\s*\\(([^)]{0,512})\\)`);
		const match = re.exec(raw);
		if (match) info[key] = decodePdfLiteral(match[1]);
	}

	const hasXmpStream = /<x:xmpmeta\b/i.test(raw) || /\/Subtype\s*\/XML\b/.test(raw);
	const xmpCreator = /<xmp:CreatorTool>([^<]{1,200})<\/xmp:CreatorTool>/i.exec(raw)?.[1]?.trim() ?? null;
	const xmpAuthor = /<dc:creator>[\s\S]{0,200}?<rdf:li>([^<]{1,200})<\/rdf:li>/i.exec(raw)?.[1]?.trim() ?? null;
	const eofCount = (raw.match(/%%EOF/g) || []).length;

	const leakFields = Object.keys(info).filter((k) => Boolean(info[k]));
	if (hasXmpStream) leakFields.push('XMPStream');
	if (eofCount > 1) leakFields.push('IncrementalHistory');

	return {
		file: basename(fileName),
		bytes: bytes.length,
		eofRevisions: eofCount,
		info,
		hasXmpStream,
		xmpCreator,
		xmpAuthor,
		exposedFieldCount: leakFields.length,
		exposedFields: leakFields,
		cleanForExternalShare: leakFields.length === 0
	};
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
	const args = process.argv.slice(2);
	const filePath = args.find((a) => !a.startsWith('-'));
	const asJson = args.includes('--json');
	if (!filePath) {
		console.error('Usage: node pdf-metadata-xmp-audit/cli.mjs <file.pdf> [--json]');
		process.exit(1);
	}
	try {
		const rep = auditPdfMetadata(readFileSync(filePath), filePath);
		if (asJson) console.log(JSON.stringify(rep, null, 2));
		else {
			console.log(`${rep.file} | Exposed Metadata Fields: ${rep.exposedFieldCount} | EOF Revisions: ${rep.eofRevisions}`);
			for (const [k, v] of Object.entries(rep.info)) console.log(`  /${k}: ${v}`);
			if (rep.hasXmpStream) console.log(`  XMP Stream: present (CreatorTool=${rep.xmpCreator ?? 'none'}, Author=${rep.xmpAuthor ?? 'none'})`);
		}
	} catch (err) {
		console.error(`Error: ${err instanceof Error ? err.message : String(err)}`);
		process.exit(1);
	}
}
