# pdf-metadata-xmp-audit

Zero-dependency MIT-licensed Node.js CLI to inspect PDF `/Info` dictionary entries and embedded XMP (`<x:xmpmeta>`) streams locally so teams can catch author names, workstation usernames, software versions, and creation timestamps before sharing PDFs externally.

## Usage

```bash
node pdf-metadata-xmp-audit/cli.mjs contract.pdf
node pdf-metadata-xmp-audit/cli.mjs contract.pdf --json
```

## Browser-Local PDF Metadata Editor & XMP Scrubber (0 KB Uploaded)

Edit `/Title`, `/Author`, `/Subject`, `/Keywords`, `/Creator`, and `/Producer` fields or strip hidden XMP streams cleanly inside browser RAM with 0 KB uploaded at [PDFFields PDF Metadata Editor](https://www.pdffields.com/pdf-metadata-editor).

## License

MIT
