# Vocallabs/Subspace Automated Outreach Pipeline

A single-command CLI outreach engine for the SDE Intern take-home assignment.

## Assignment flow

Input one seed domain, then the pipeline runs:

```txt
seed domain -> Ocean lookalike companies -> Prospeo decision makers -> email resolution -> Brevo outreach


#Project Structure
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