require('dotenv').config();
const readline = require('readline/promises');
const { stdin: input, stdout: output } = require('process');
const { getLookalikeCompanies } = require('./services/oceanService');
const { findDecisionMakers } = require('./services/prospeoService');
const { resolveEmails } = require('./services/emailResolver');
const { generateEmail } = require('./services/emailCopy');
const { sendWithBrevo } = require('./services/brevoService');
const { writeOutputs } = require('./utils/outputWriter');
const { normaliseDomain } = require('./utils/normalise');

function loadConfig() {
  return {
    mode: (process.env.MODE || 'mock').toLowerCase(),
    dryRun: String(process.env.DRY_RUN || 'true').toLowerCase() !== 'false',
    maxCompanies: Number(process.env.MAX_COMPANIES || 5),
    maxContactsPerCompany: Number(process.env.MAX_CONTACTS_PER_COMPANY || 3),
    senderName: process.env.SENDER_NAME || 'Rewant Anand',
    senderEmail: process.env.SENDER_EMAIL || 'hello@example.com',
    oceanApiKey: process.env.OCEAN_API_KEY || '',
    prospeoApiKey: process.env.PROSPEO_API_KEY || '',
    eazyreachApiKey: process.env.EAZYREACH_API_KEY || '',
    brevoApiKey: process.env.BREVO_API_KEY || '',
    oceanApiUrl: process.env.OCEAN_API_URL || 'https://api.ocean.io/v2/search/companies',
    prospeoApiUrl: process.env.PROSPEO_API_URL || 'https://api.prospeo.io/domain-search',
    eazyreachApiUrl: process.env.EAZYREACH_API_URL || 'https://api.eazyreach.app/api/linkedin-to-email'
  };
}

function printStage(title) {
  console.log(`\n========== ${title} ==========`);
}

function printSummary(companies, contacts, emails) {
  console.log('\nSafety checkpoint summary');
  console.log(`Companies found: ${companies.length}`);
  console.log(`Contacts found: ${contacts.length}`);
  console.log(`Contacts with email: ${emails.filter(c => c.email).length}`);
  console.log(`Contacts skipped without email: ${emails.filter(c => !c.email).length}`);
  console.log('\nPreview:');
  emails.slice(0, 10).forEach((c, idx) => {
    console.log(`${idx + 1}. ${c.companyName} | ${c.name} | ${c.title} | ${c.email || 'NO EMAIL'} | ${c.emailStatus}`);
  });
}

async function main() {
  const config = loadConfig();
  const rl = readline.createInterface({ input, output });

  try {
    console.log('\nVocallabs/Subspace Automated Outreach Pipeline');
    console.log(`Mode: ${config.mode}`);
    console.log(`Dry run: ${config.dryRun ? 'ON - no real emails will be sent' : 'OFF - Brevo can send after confirmation'}`);

    const answer = await rl.question('\nEnter seed company domain, for example cashfree.com: ');
    const seedDomain = normaliseDomain(answer);

    if (!seedDomain || !seedDomain.includes('.')) {
      console.log('Please enter a valid domain like cashfree.com');
      return;
    }

    printStage('1. Ocean: finding lookalike companies');
    const companies = await getLookalikeCompanies(seedDomain, config);
    companies.forEach((c, i) => console.log(`${i + 1}. ${c.companyName} - ${c.domain} (${c.source})`));

    printStage('2. Prospeo: finding decision makers');
    const contacts = await findDecisionMakers(companies, config);
    contacts.forEach((c, i) => console.log(`${i + 1}. ${c.companyName} - ${c.name} - ${c.title} - ${c.email || c.linkedInUrl || 'no email/linkedin'}`));

    printStage('3. Eazyreach/Resolver: resolving work emails');
    const resolvedContacts = await resolveEmails(contacts, config);
    resolvedContacts.forEach((c, i) => console.log(`${i + 1}. ${c.name} - ${c.email || 'NO EMAIL'} - ${c.emailStatus}`));

    printStage('4. Brevo: preparing personalized outreach');
    const prepared = resolvedContacts.map(contact => {
      const email = generateEmail(contact, seedDomain);
      return { ...contact, ...email };
    });

    printSummary(companies, contacts, prepared);

    const confirmation = await rl.question('\nType yes to continue to Brevo step, or anything else to stop after preview: ');
    const shouldContinue = confirmation.trim().toLowerCase() === 'yes';

    const finalRecords = [];
    if (shouldContinue) {
      for (const record of prepared) {
        if (!record.email) {
          finalRecords.push({ ...record, sendStatus: 'skipped_missing_email' });
          continue;
        }
        const sendResult = await sendWithBrevo(record, { subject: record.subject, body: record.body }, config);
        finalRecords.push({ ...record, sendStatus: sendResult.status, messageId: sendResult.messageId });
        console.log(`${record.email}: ${sendResult.status}`);
      }
    } else {
      prepared.forEach(record => finalRecords.push({ ...record, sendStatus: 'stopped_at_safety_checkpoint' }));
    }

    const paths = writeOutputs(finalRecords);
    console.log('\nDone. Output saved:');
    console.log(paths.csvPath);
    console.log(paths.jsonPath);
  } finally {
    rl.close();
  }
}

main().catch(error => {
  console.error('\nPipeline failed:', error.message);
  process.exit(1);
});
