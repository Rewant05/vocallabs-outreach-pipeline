const axios = require('axios');
const { clean } = require('../utils/normalise');

async function resolveEmails(contacts, config) {
  const resolved = [];

  for (const contact of contacts) {
    if (contact.email) {
      resolved.push({ ...contact, emailStatus: 'already_available' });
      continue;
    }

    if (config.mode === 'live' && config.eazyreachApiKey && contact.linkedInUrl) {
      try {
        const response = await axios.post(config.eazyreachApiUrl, {
          linkedin_url: contact.linkedInUrl
        }, {
          headers: { Authorization: `Bearer ${config.eazyreachApiKey}` },
          timeout: 20000
        });

        const email = clean(response.data?.email || response.data?.data?.email);
        resolved.push({
          ...contact,
          email,
          emailStatus: email ? 'resolved_by_eazyreach' : 'not_found'
        });
        continue;
      } catch (error) {
        resolved.push({ ...contact, emailStatus: `resolver_failed: ${error.message}` });
        continue;
      }
    }

    resolved.push({ ...contact, emailStatus: 'missing_email_skipped' });
  }

  return resolved;
}

module.exports = { resolveEmails };
