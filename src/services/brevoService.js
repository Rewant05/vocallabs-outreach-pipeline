const axios = require('axios');

async function sendWithBrevo(contact, email, config) {
  if (config.dryRun) {
    return { status: 'dry_run_not_sent', messageId: '' };
  }

  if (!config.brevoApiKey) {
    return { status: 'skipped_missing_brevo_api_key', messageId: '' };
  }

  if (!contact.email) {
    return { status: 'skipped_missing_recipient_email', messageId: '' };
  }

  const payload = {
    sender: { name: config.senderName, email: config.senderEmail },
    to: [{ email: contact.email, name: contact.name }],
    subject: email.subject,
    textContent: email.body
  };

  try {
    const response = await axios.post('https://api.brevo.com/v3/smtp/email', payload, {
      headers: {
        'api-key': config.brevoApiKey,
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      timeout: 20000
    });

    return { status: 'sent', messageId: response.data?.messageId || '' };
  } catch (error) {
    return { status: `send_failed: ${error.response?.data?.message || error.message}`, messageId: '' };
  }
}

module.exports = { sendWithBrevo };
