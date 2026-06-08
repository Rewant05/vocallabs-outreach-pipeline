# Vocallabs/Subspace Automated Outreach Pipeline

A single-command CLI outreach engine for the SDE Intern take-home assignment.

## Assignment flow

Input one seed domain, then the pipeline runs:

```txt
seed domain -> Ocean lookalike companies -> Prospeo decision makers -> email resolution -> Brevo outreach
```

The project supports two modes:

1. **Mock/demo mode**: uses exported Ocean Excel files and Prospeo revealed contact `.txt` files.
2. **Live mode**: uses API keys from `.env` where available.

Mock mode is useful because free credits/account access can be unreliable, but the code structure still follows the same end-to-end automation flow.

---

## Quick start

```bash
npm install
copy .env.example .env   # Windows PowerShell: copy .env.example .env
npm start
```

When prompted, enter a seed domain such as:

```txt
cashfree.com
```

The program will:

1. Read matching Ocean Excel export from `data/ocean/`.
2. Extract similar/lookalike company domains.
3. Read Prospeo revealed employee contacts from `data/prospeo/`.
4. Resolve/keep work emails.
5. Generate personalized email copy.
6. Show a safety checkpoint before sending.
7. Send through Brevo only if `DRY_RUN=false`, `BREVO_API_KEY` is set, and you type `yes`.
8. Save logs in `output/outreach-log.csv` and `output/outreach-log.json`.

---

## Put your downloaded files here

Create this exact structure:

```txt
data/
  ocean/
    billdesk.xlsx
    cashfree.xlsx
    instamojo.xlsx
    paytm.xlsx
    phonepe.xlsx
  prospeo/
    billdesk.txt
    cashfree.txt
    instamojo.txt
    paytm.txt
    phonepe.txt
```

Rename your files cleanly. For example:

```txt
Bill-desk Excel  -> billdesk.xlsx
cashfree-excel   -> cashfree.xlsx
instamojo-excel  -> instamojo.xlsx
paytm-cel        -> paytm.xlsx
phonepay-excel   -> phonepe.xlsx
PhonePe.txt      -> phonepe.txt
```

---

## Demo mode

Keep this in `.env`:

```env
MODE=mock
DRY_RUN=true
```

This will not send real emails. It will generate previews and logs, which is safe for demo.

---

## Real Brevo sending

Only do this when your domain email is ready.

```env
DRY_RUN=false
SENDER_EMAIL=yourname@yourdomain.com
BREVO_API_KEY=your_brevo_api_key
```

Then run:

```bash
npm start
```

The CLI will still ask for confirmation before sending.

---

## Interview talking points

- Each stage is modular: `oceanService`, `prospeoService`, `emailResolver`, `brevoService`.
- The pipeline handles missing contacts and missing emails without crashing.
- The final safety checkpoint prevents accidental mass emails.
- Output logs make the run auditable.
- Mock fallback demonstrates the same flow even when third-party credits are unavailable.

---

## Submission checklist

Submit:

1. ZIP file of this project.
2. GitHub repository link.
3. Explaino demo video link.
4. Domain setup proof/payment screenshot if asked.
5. Submit everything in the official portal/form.


## Current demo data format

This version is configured for CSV exports:

```
data/ocean/billdesk.csv
data/ocean/cashfree.csv
data/ocean/instamojo.csv
data/prospeo/contacts.csv
```

`contacts.csv` should have columns like `name,title,company,domain,email,linkedin_url`.

Run:

```bash
npm install
copy .env.example .env
npm start
```

For demo, enter one seed domain such as `cashfree.com`, `instamojo.com`, or `billdesk.com`.
