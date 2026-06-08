const path = require('path');
const fs = require('fs');
const { ensureDir } = require('./fileUtils');

function escapeCsv(value) {
  const str = value === undefined || value === null ? '' : String(value);
  if (/[",\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
}

function writeOutputs(records) {
  const outputDir = path.join(process.cwd(), 'output');
  ensureDir(outputDir);

  const jsonPath = path.join(outputDir, 'outreach-log.json');
  const csvPath = path.join(outputDir, 'outreach-log.csv');

  fs.writeFileSync(jsonPath, JSON.stringify(records, null, 2));

  const headers = ['companyName', 'domain', 'name', 'title', 'email', 'linkedInUrl', 'emailStatus', 'sendStatus', 'subject', 'source'];
  const rows = [headers.join(',')];
  for (const r of records) {
    rows.push(headers.map(h => escapeCsv(r[h])).join(','));
  }
  fs.writeFileSync(csvPath, rows.join('\n'));

  return { jsonPath, csvPath };
}

module.exports = { writeOutputs };
