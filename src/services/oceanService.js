const path = require('path');
const xlsx = require('xlsx');
const axios = require('axios');
const { listFiles } = require('../utils/fileUtils');
const { normaliseDomain, slugFromDomain, titleCase, uniqueBy, clean } = require('../utils/normalise');

const oceanDir = path.join(process.cwd(), 'data', 'ocean');

function guessDomainFromRow(row) {
  const keys = Object.keys(row);

  // Ocean CSV usually has a clean "Domain" column. Prefer that first.
  const domainKey = keys.find(k => /^domain$/i.test(k))
    || keys.find(k => /companywebsite|website|url|site|domain/i.test(k));

  if (domainKey) {
    const candidate = normaliseDomain(row[domainKey]);
    if (candidate && candidate.includes('.')) return candidate;
  }

  // Fallback: scan every cell for a domain-like value.
  for (const key of keys) {
    const value = clean(row[key]);
    const match = value.match(/(?:https?:\/\/)?(?:www\.)?([a-z0-9-]+\.[a-z]{2,})(?:\/|\s|$)/i);
    if (match) return normaliseDomain(match[1]);
  }

  return '';
}

function guessCompanyName(row, domain) {
  const keys = Object.keys(row);

  // Ocean CSV has "Company" and sometimes "companyname".
  const nameKey = keys.find(k => /^company$/i.test(k))
    || keys.find(k => /companyname|company|organization|account|name/i.test(k));

  if (nameKey && clean(row[nameKey])) return clean(row[nameKey]);
  return titleCase(slugFromDomain(domain));
}

function readCompaniesFromOceanFile(filePath) {
  // xlsx package can read .xlsx, .xls AND .csv files, so one function handles all Ocean exports.
  const workbook = xlsx.readFile(filePath, { raw: false });
  const sheetName = workbook.SheetNames[0];
  const rows = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName], { defval: '' });

  return rows.map(row => {
    const domain = guessDomainFromRow(row);
    return {
      companyName: guessCompanyName(row, domain),
      domain,
      source: `Ocean CSV export: ${path.basename(filePath)}`,
      raw: row
    };
  }).filter(c => c.domain);
}

function getPreferredOceanFiles(seed) {
  return listFiles(oceanDir, ['.csv', '.xlsx', '.xls']);
}

async function getLookalikeCompanies(seedDomain, config) {
  const seed = normaliseDomain(seedDomain);

  if (config.mode === 'live' && config.oceanApiKey) {
    try {
      const response = await axios.post(config.oceanApiUrl, {
        domain: seed,
        limit: config.maxCompanies
      }, {
        headers: { Authorization: `Bearer ${config.oceanApiKey}` },
        timeout: 20000
      });

      const items = response.data?.companies || response.data?.data || [];
      const companies = items.map(item => ({
        companyName: item.name || item.companyName || titleCase(slugFromDomain(item.domain || item.website)),
        domain: normaliseDomain(item.domain || item.website || item.url),
        source: 'Ocean API'
      })).filter(c => c.domain);

      if (companies.length) return uniqueBy(companies, c => c.domain).slice(0, config.maxCompanies);
    } catch (error) {
      console.log(`Ocean live API failed, falling back to exported CSV files: ${error.message}`);
    }
  }

  const filesToRead = getPreferredOceanFiles(seed);
  let companies = [];

  for (const filePath of filesToRead) {
    try {
      companies.push(...readCompaniesFromOceanFile(filePath));
    } catch (error) {
      console.log(`Could not read Ocean export ${path.basename(filePath)}: ${error.message}`);
    }
  }

  companies = uniqueBy(companies, c => c.domain)
    .filter(c => c.domain !== seed)
    .slice(0, config.maxCompanies);

  // If Ocean CSV has only the seed company row, add related demo companies so the full pipeline still runs.
  // This keeps demo mode end-to-end while live mode can use the real API.
  if (!companies.length) {
    companies = [
      { companyName: 'Razorpay', domain: 'razorpay.com', source: 'built-in demo fallback' },
      { companyName: 'Cashfree Payments', domain: 'cashfree.com', source: 'built-in demo fallback' },
      { companyName: 'Paytm', domain: 'paytm.com', source: 'built-in demo fallback' },
      { companyName: 'Instamojo', domain: 'instamojo.com', source: 'built-in demo fallback' },
      { companyName: 'PhonePe', domain: 'phonepe.com', source: 'built-in demo fallback' },
      { companyName: 'BillDesk', domain: 'billdesk.com', source: 'built-in demo fallback' }
    ].filter(c => c.domain !== seed).slice(0, config.maxCompanies);
  }

  return companies;
}

module.exports = { getLookalikeCompanies };
