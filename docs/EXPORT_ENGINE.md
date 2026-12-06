# Assessment Export Engine

## Supported Formats

- **PDF (`pdfkit`):** Server-rendered A4 document with title, instructions, questions, and variant-appropriate answers.
- **CSV (`csvSanitizer.js`):** UTF-8 with BOM, RFC 4180 quoting, and spreadsheet formula-injection neutralization (`=`, `+`, `-`, `@`, `\t`, `\r` prefixed with `'`).
- **JSON:** Versioned schema (`schemaVersion: "1.0"`) containing projected metadata and items.

## Student Answer-Key Isolation

`server/src/services/assessmentProjection.service.js` projects `student` exports and previews to strip `correctOptionId`, `explanation`, `bugDescription`, `correctedCode`, and `sourceEvidence`.
