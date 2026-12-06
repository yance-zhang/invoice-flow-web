# InvoiceFlow Frontend

Next.js dashboard for invoice email records and OCR review.

## Pages

- `/` — email records
- `/email?email=<id>` — email record detail and attachments
- `/attachments` — attachment list
- `/ocr?email=<id>&attachment=<id>` — original file and OCR field comparison

## Setup

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Set these server-side variables in `.env.local`:

```text
INVOICEFLOW_API_URL=http://localhost:5000
INVOICEFLOW_API_TOKEN=<same token configured by the Python API>
```

The Next.js route handlers keep the shared API token on the server and proxy requests to the Python backend. Do not prefix it with `NEXT_PUBLIC_`.

Attachments enter the system through the inbound email webhook. The frontend lists those email-linked attachments and opens their OCR comparison view.
