const fs = require('fs');
const path = require('path');
const axios = require('axios');
const { listFiles, readTextSafe } = require('../utils/fileUtils');
const { normaliseDomain, slugFromDomain, titleCase, uniqueBy, clean } = require('../utils/normalise');

const prospeoDir = path.join(process.cwd(), 'data', 'prospeo');
const emailRegex = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const linkedInRegex = /https?:\/\/(?:www\.)?linkedin\.com\/in\/[A-Za-z0-9_\-%/]+/gi;
const seniorityRegex = /(founder|co-founder|ceo|cto|coo|cmo|cfo|vp|vice president|head|director|chief|growth|sales|marketing|partnership|business development|product manager|software engineer)/i;

function parseCsvLine(line) {
  const values = [];
  let current = '';
  let insideQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const next = line[i + 1];

    if (char === '"' && insideQuotes && next === '"') {
      current += '"';
      i++;
    } else if (char === '"') {
      insideQuotes = !insideQuotes;
    } else if (char === ',' && !insideQuotes) {
      values.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  values.push(current.trim());
  return values;
}

function parseContactsCsv(csvPath) {
  if (!fs.existsSync(csvPath)) return [];

  const text = fs.readFileSync(csvPath, 'utf8').replace(/^\uFEFF/, '');
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  if (lines.length < 2) return [];

  const headers = parseCsvLine(lines[0]).map(h => h.toLowerCase().replace(/[^a-z0-9]/g, ''));

  return lines.slice(1).map(line => {
    const values = parseCsvLine(line);
    const row = {};
    headers.forEach((header, index) => row[header] = values[index] || '');

    return {
      name: clean(row.name || row.fullname || row.person || row.contact),
      title: clean(row.title || row.position || row.role || 'Decision Maker'),
      companyName: clean(row.company || row.companyname),
      domain: normaliseDomain(row.domain || row.companydomain || row.website),
      email: clean(row.email || row.workemail),
      linkedInUrl: clean(row.linkedinurl || row.linkedin || row.profileurl),
      source: 'Prospeo combined CSV'
    };
  }).filter(c => c.domain && (c.email || c.name || c.linkedInUrl));
}

function parseContactsFromText(text, company) {
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const emails = text.match(emailRegex) || [];
  const linkedins = text.match(linkedInRegex) || [];
  const contacts = [];

  if (!lines.length && !emails.length) return contacts;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const emailMatch = line.match(emailRegex);
    const linkedInMatch = line.match(linkedInRegex);

    if (emailMatch || seniorityRegex.test(line)) {
      const previous = lines[i - 1] || '';
      const next = lines[i + 1] || '';
      const maybeName = !emailRegex.test(previous) && !linkedInRegex.test(previous) && previous.length < 80 ? previous : '';
      const position = seniorityRegex.test(line) && !emailRegex.test(line) ? line : (seniorityRegex.test(next) ? next : 'Decision Maker');

      contacts.push({
        name: maybeName || titleCase((emailMatch?.[0] || '').split('@')[0].replace(/[._-]/g, ' ')) || 'Decision Maker',
        title: position,
        email: emailMatch?.[0] || '',
        linkedInUrl: linkedInMatch?.[0] || '',
        companyName: company.companyName,
        domain: company.domain,
        source: `Prospeo txt export: ${company.domain}`
      });
    }
  }

  for (let i = 0; i < emails.length; i++) {
    contacts.push({
      name: titleCase(emails[i].split('@')[0].replace(/[._-]/g, ' ')),
      title: 'Decision Maker',
      email: emails[i],
      linkedInUrl: linkedins[i] || '',
      companyName: company.companyName,
      domain: company.domain,
      source: `Prospeo txt export: ${company.domain}`
    });
  }

  return uniqueBy(contacts, c => `${c.email || c.linkedInUrl || c.name}-${c.domain}`);
}

function findTextFileForCompany(company) {
  const slug = slugFromDomain(company.domain || company.companyName);
  const files = listFiles(prospeoDir, ['.txt']);
  return files.find(f => path.basename(f).toLowerCase().replace(/[^a-z0-9]/g, '').includes(slug));
}

async function findDecisionMakers(companies, config) {
  const allContacts = [];
  const combinedCsvContacts = parseContactsCsv(path.join(prospeoDir, 'contacts.csv'));

  for (const company of companies) {
    if (config.mode === 'live' && config.prospeoApiKey) {
      try {
        const response = await axios.post(config.prospeoApiUrl, {
          company_domain: normaliseDomain(company.domain),
          seniority: ['c_suite', 'vp', 'head', 'director'],
          limit: config.maxContactsPerCompany
        }, {
          headers: { 'X-KEY': config.prospeoApiKey, Authorization: `Bearer ${config.prospeoApiKey}` },
          timeout: 20000
        });

        const people = response.data?.people || response.data?.data || [];
        const contacts = people.map(person => ({
          name: clean(person.name || person.full_name),
          title: clean(person.title || person.position || 'Decision Maker'),
          email: clean(person.email),
          linkedInUrl: clean(person.linkedin_url || person.linkedin || person.profile_url),
          companyName: company.companyName,
          domain: company.domain,
          source: 'Prospeo API'
        })).filter(c => c.name || c.email || c.linkedInUrl);

        allContacts.push(...contacts.slice(0, config.maxContactsPerCompany));
        continue;
      } catch (error) {
        console.log(`Prospeo live API failed for ${company.domain}, falling back to local files: ${error.message}`);
      }
    }

    const fromCombinedCsv = combinedCsvContacts
      .filter(c => normaliseDomain(c.domain) === normaliseDomain(company.domain))
      .map(c => ({ ...c, companyName: c.companyName || company.companyName, domain: company.domain }));

    if (fromCombinedCsv.length) {
      allContacts.push(...fromCombinedCsv.slice(0, config.maxContactsPerCompany));
      continue;
    }

    const filePath = findTextFileForCompany(company);
    if (filePath) {
      const text = readTextSafe(filePath);
      allContacts.push(...parseContactsFromText(text, company).slice(0, config.maxContactsPerCompany));
    } else {
      allContacts.push({
        name: 'Decision Maker',
        title: 'Founder / Growth Leader',
        email: '',
        linkedInUrl: '',
        companyName: company.companyName,
        domain: company.domain,
        source: 'generated placeholder because Prospeo data was missing'
      });
    }
  }

  return uniqueBy(allContacts, c => `${c.email || c.linkedInUrl || c.name}-${c.domain}`);
}

module.exports = { findDecisionMakers };
