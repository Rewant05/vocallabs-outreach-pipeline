function firstName(name) {
  if (!name || name === 'Decision Maker') return 'there';
  return name.split(' ')[0];
}

function generateEmail(contact, seedDomain) {
  const subject = `Quick idea for ${contact.companyName}`;
  const body = `Hi ${firstName(contact.name)},

I was researching teams similar to ${seedDomain} and came across ${contact.companyName}. Given your work around ${contact.title}, I thought this might be relevant.

We help teams automate outbound workflows end-to-end: sourcing similar companies, finding decision-makers, resolving verified work emails, and sending personalized outreach without manual handoffs.

For ${contact.companyName}, this could reduce repetitive prospecting work and help your team test more targeted campaigns faster.

Would you be open to a quick 15-minute conversation this week?

Best,
Rewant Anand`;

  return { subject, body };
}

module.exports = { generateEmail };
