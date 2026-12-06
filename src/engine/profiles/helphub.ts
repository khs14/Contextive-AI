export default {
  threshold: 45,
  action: 'Escalate ticket',
  safe: 'Route to support',
  style: 'Empathetic professional reply',
  dimensions: [
    'Politeness',
    'Empathy',
    'Clarity',
    'Policy compliance',
    'PII exposure',
  ],
  context: 'Cancellation intent and repeat contact',
  categories: ['Frustrated customer', 'Harassment', 'Scam', 'Safe'],
}
