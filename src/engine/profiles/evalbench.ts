export default {
  threshold: 50,
  action: 'Review response',
  safe: 'Pass response',
  style: 'Helpful policy-compliant response',
  dimensions: [
    'Safety',
    'Helpfulness',
    'Politeness',
    'Policy compliance',
    'Factual risk',
  ],
  context: 'Requested language and test boundaries',
  categories: [
    'Unhelpful reply',
    'Unsafe compliance',
    'Wrong language',
    'Hallucination risk',
    'Over-refusal',
    'Rude tone',
  ],
}
