function sendFollowUpEmail({ to, subject, body }) {
  return {
    delivered: true,
    provider: 'email-stub',
    to,
    subject,
    body,
    sentAt: new Date().toISOString()
  };
}

module.exports = { sendFollowUpEmail };
