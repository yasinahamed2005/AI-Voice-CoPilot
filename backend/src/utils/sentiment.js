function scoreSentiment(text = '') {
  const lower = String(text).toLowerCase();
  const positiveWords = ['yes', 'interested', 'good', 'great', 'sure', 'okay', 'eligible', 'approve'];
  const negativeWords = ['no', 'not', 'confused', 'issue', 'problem', 'expensive', 'later', 'maybe'];

  let score = 0;

  positiveWords.forEach((word) => {
    if (lower.includes(word)) {
      score += 1;
    }
  });

  negativeWords.forEach((word) => {
    if (lower.includes(word)) {
      score -= 1;
    }
  });

  if (score > 1) return 'positive';
  if (score < 0) return 'negative';
  return 'neutral';
}

module.exports = { scoreSentiment };
