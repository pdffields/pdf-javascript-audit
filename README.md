# pdf-javascript-audit

Zero-dependency Node.js CLI to scan PDF files locally for embedded `/JavaScript`, `/JS`, `/OpenAction`, `/AA` (Additional Actions), `/Launch`, `/SubmitForm`, `/ImportData`, `/GoToR`, `/RichMedia`, and `/XFA` active triggers before opening or distributing documents.

Companion browser-local PDF JavaScript remover (100% client-side, zero uploads):
https://www.pdffields.com/remove-javascript-from-pdf

## Run locally

```bash
node cli.mjs incoming-invoice.pdf
node cli.mjs incoming-invoice.pdf --strict --json
```

## License

MIT
