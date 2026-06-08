# Vocallabs/Subspace Automated Outreach Pipeline

A single-command CLI outreach engine built for the Vocallabs/Subspace SDE Intern take-home assignment.

This project takes one seed company domain as input and runs an automated cold outreach pipeline end-to-end.

---

## Assignment Flow

Input one seed domain, then the pipeline runs:

```txt
seed domain -> Ocean lookalike companies -> Prospeo decision makers -> email resolution -> Brevo outreach
```

In this implementation, the same flow is demonstrated using CSV-based data:

```txt
seed domain -> Ocean CSV exports -> Prospeo contacts CSV -> email resolver -> Brevo dry-run -> output logs
```

The user enters only one input, for example:

```txt
paytm.com
```

After that, all stages run automatically.

---

## Current Implementation

This version is configured for CSV-based demo mode.

Because free API credits and third-party account access can be unreliable during assignment development, this project uses exported CSV data from Ocean and Prospeo. The code structure still follows the required end-to-end automation flow and can be extended to live APIs later by replacing the CSV-reading logic inside the service files.

The project currently uses:

1. Ocean CSV exports for similar/lookalike companies.
2. One combined Prospeo contacts CSV for decision-makers.
3. Email resolver logic to keep available emails and skip missing ones safely.
4. Brevo-style outreach step in dry-run mode.
5. Safety checkpoint before the sending step.
6. CSV and JSON output logs after execution.

---

## Tech Stack

- Node.js
- JavaScript
- CLI application
- CSV parsing
- Modular service-based architecture
- File-based mock/demo data
- Brevo-ready outreach layer

---

## Project Structure

```txt
vocallabs-outreach-pipeline/
│
├── src/
│   ├── index.js
│   └── services/
│       ├── oceanService.js
│       ├── prospeoService.js
│       ├── emailResolver.js
│       └── brevoService.js
│
├── data/
│   ├── ocean/
│   │   ├── billdesk.csv
│   │   ├── cashfree.csv
│   │   ├── instamojo.csv
│   │   ├── paytm.csv
│   │   └── phonepe.csv
│   │
│   └── prospeo/
│       └── contacts.csv
│
├── output/
│   ├── outreach-log.csv
│   └── outreach-log.json
│
├── .env.example
├── package.json
├── package-lock.json
└── README.md
```

---

## Folder Explanation

### `src/`

Contains the main source code of the CLI application.

### `src/index.js`

This is the entry point of the application. It handles:

- taking the seed domain input
- running all pipeline stages
- printing stage-wise output
- showing the safety checkpoint
- saving the final logs

### `src/services/oceanService.js`

Handles the Ocean stage.

It reads CSV files from:

```txt
data/ocean/
```

It extracts company names and domains from Ocean CSV exports.

### `src/services/prospeoService.js`

Handles the Prospeo stage.

It reads the combined contacts file from:

```txt
data/prospeo/contacts.csv
```

It matches decision-makers with the companies found from the Ocean stage.

### `src/services/emailResolver.js`

Handles the email resolution stage.

If a contact already has a work email, it marks the email status as:

```txt
already_available
```

If a contact does not have an email, the pipeline skips that contact safely instead of crashing.

### `src/services/brevoService.js`

Handles the outreach sending layer.

In demo mode, it does not send real emails. It logs the outreach result as:

```txt
dry_run_not_sent
```

When real Brevo credentials are configured and `DRY_RUN=false`, this layer can be connected to real email sending.

### `data/ocean/`

Contains Ocean CSV exports.

Expected files:

```txt
billdesk.csv
cashfree.csv
instamojo.csv
paytm.csv
phonepe.csv
```

### `data/prospeo/`

Contains the combined Prospeo contacts file.

Expected file:

```txt
contacts.csv
```

### `output/`

Stores generated logs after the pipeline runs.

Generated files:

```txt
outreach-log.csv
outreach-log.json
```

---

## Data Setup

Create this exact data structure:

```txt
data/
  ocean/
    billdesk.csv
    cashfree.csv
    instamojo.csv
    paytm.csv
    phonepe.csv

  prospeo/
    contacts.csv
```

---

## Ocean CSV Format

Ocean CSV files should contain company and domain-related information.

The parser is flexible and tries to detect fields such as:

```txt
company
name
domain
website
url
```

Example Ocean CSV row:

```csv
company,domain,website
Cashfree Payments,cashfree.com,https://www.cashfree.com
```

Recommended file names:

```txt
billdesk.csv
cashfree.csv
instamojo.csv
paytm.csv
phonepe.csv
```

If downloaded files have different names, rename them.

Example:

```txt
Bill-desk.csv        -> billdesk.csv
cashfree-excel.csv   -> cashfree.csv
instamojo-excel.csv  -> instamojo.csv
paytm-cel.csv        -> paytm.csv
phonepay.csv         -> phonepe.csv
```

---

## Prospeo Contacts CSV Format

The combined Prospeo contacts file should be placed here:

```txt
data/prospeo/contacts.csv
```

Recommended columns:

```txt
name,title,company,domain,email,linkedin_url
```

Example:

```csv
name,title,company,domain,email,linkedin_url
Reeju Datta,Co-Founder,Cashfree Payments,cashfree.com,reeju@cashfree.com,https://linkedin.com/in/example
Pranay Patil,Senior Product Manager,BillDesk,billdesk.com,pranay.patil@billdesk.com,https://linkedin.com/in/example
Aditya Sengupta,Co-Founder and CTO,Instamojo,instamojo.com,aditya@instamojo.com,https://linkedin.com/in/example
```

---

## Environment Setup

Create `.env` from `.env.example`.

For Windows PowerShell:

```bash
copy .env.example .env
```

For macOS/Linux:

```bash
cp .env.example .env
```

For demo mode, keep:

```env
MODE=mock
DRY_RUN=true
MAX_COMPANIES=5
MAX_CONTACTS_PER_COMPANY=3
```

---

## Quick Start

Install dependencies:

```bash
npm install
```

Create environment file:

```bash
copy .env.example .env
```

Run the project:

```bash
npm start
```

When prompted, enter a seed domain such as:

```txt
paytm.com
```

or:

```txt
cashfree.com
```

---

## What the Program Does

The program will:

1. Take one seed domain from the user.
2. Read Ocean CSV exports from `data/ocean/`.
3. Find similar/lookalike companies.
4. Read decision-maker contacts from `data/prospeo/contacts.csv`.
5. Match contacts with the companies found from Ocean data.
6. Resolve or keep available work emails.
7. Generate personalized outreach email copy.
8. Show a safety checkpoint before the sending step.
9. Continue only if the user types `yes`.
10. Run the Brevo outreach step in dry-run mode.
11. Save final logs in `output/outreach-log.csv` and `output/outreach-log.json`.

---

## Example Demo Run

Input:

```txt
paytm.com
```

Expected pipeline flow:

```txt
paytm.com
-> Ocean CSV exports find BillDesk, Cashfree, Instamojo, PhonePe
-> Prospeo contacts.csv finds decision-makers
-> Email resolver keeps available emails
-> Brevo dry-run prepares outreach
-> Safety checkpoint appears before sending
-> Output logs are generated
```

Example terminal output:

```txt
Vocallabs/Subspace Automated Outreach Pipeline
Mode: mock
Dry run: ON - no real emails will be sent

Enter seed company domain, for example cashfree.com: paytm.com

========== 1. Ocean: finding lookalike companies ==========
1. BillDesk - billdesk.com
2. Cashfree Payments - cashfree.com
3. Instamojo - instamojo.com
4. PhonePe - phonepe.com

========== 2. Prospeo: finding decision makers ==========
1. BillDesk - Pranay Patil - Senior Product Manager
2. Cashfree Payments - Reeju Datta - Co-Founder
3. Instamojo - Aditya Sengupta - Co-Founder and CTO
4. PhonePe - Shubham Shinde - Software Engineer

========== 3. Eazyreach/Resolver: resolving work emails ==========
1. Pranay Patil - pranay.patil@billdesk.com - already_available
2. Reeju Datta - reeju@cashfree.com - already_available
3. Aditya Sengupta - aditya@instamojo.com - already_available
4. Shubham Shinde - shubham.shinde@phonepe.com - already_available

========== 4. Brevo: preparing personalized outreach ==========

Safety checkpoint summary
Companies found: 4
Contacts found: 4
Contacts with email: 4
Contacts skipped without email: 0

Type yes to continue to Brevo step, or anything else to stop after preview: yes

pranay.patil@billdesk.com: dry_run_not_sent
reeju@cashfree.com: dry_run_not_sent
aditya@instamojo.com: dry_run_not_sent
shubham.shinde@phonepe.com: dry_run_not_sent

Done. Output saved:
output/outreach-log.csv
output/outreach-log.json
```

---

## Safety Checkpoint

Before the Brevo outreach step, the CLI displays a safety checkpoint.

It shows:

- number of companies found
- number of contacts found
- number of contacts with emails
- number of skipped contacts
- preview of recipients

The user must type:

```txt
yes
```

to continue.

This prevents accidental email sending.

---

## Demo Mode

For assignment demo, use:

```env
MODE=mock
DRY_RUN=true
```

This runs the complete pipeline but does not send real emails.

In demo mode, the Brevo step logs each email as:

```txt
dry_run_not_sent
```

This confirms that the sending stage was reached safely.

---

## Real Brevo Sending

Only enable real sending when your domain email and Brevo API key are ready.

Use:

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

Important:

```txt
Do not commit real API keys or secrets to GitHub.
```

---

## Output Logs

After every successful run, the project saves logs inside:

```txt
output/
```

Generated files:

```txt
output/outreach-log.csv
output/outreach-log.json
```

These logs contain:

- company name
- company domain
- contact name
- contact role/title
- email
- resolver status
- sending status

The logs make each run auditable.

---

## Error Handling

The pipeline is designed to handle messy data safely.

It handles:

- missing contacts
- missing emails
- empty CSV rows
- duplicate companies
- unavailable data
- partial failures
- dry-run mode

Missing data does not crash the run. The contact is skipped or logged safely.

---

## Why CSV Demo Mode Is Used

The assignment originally mentions Ocean, Prospeo, Eazyreach, and Brevo APIs.

However, free API credits and account access can be unreliable during assignment development.

So this implementation uses exported CSV files for Ocean and Prospeo data while keeping the same pipeline architecture.

The services are modular, so live API calls can be added later inside:

```txt
oceanService.js
prospeoService.js
emailResolver.js
brevoService.js
```

---

## Interview Talking Points

- The system takes only one manual input: a seed domain.
- Each stage is modular and separated into its own service file.
- The output of one stage automatically becomes the input of the next.
- Ocean data is read from CSV exports.
- Prospeo decision-maker contacts are read from a combined contacts CSV.
- Missing contacts and emails are handled safely.
- The resolver marks available emails and skips missing emails.
- A safety checkpoint prevents accidental mass sending.
- `DRY_RUN=true` makes the demo safe.
- Output logs make every run auditable.
- The code can be extended to real APIs with minimal changes.

---

## Submission Checklist

Submit:

1. ZIP file of this project.
2. GitHub repository link.
3. Explaino demo video link.
4. Domain setup proof/payment screenshot if asked.
5. Submit everything in the official portal/form.

---

## Repository

```txt
https://github.com/Rewant05/vocallabs-outreach-pipeline
```
