export default {
  threshold: 70,
  action: 'Review row',
  safe: 'Keep row',
  style: 'Minimal edits preserving meaning',
  dimensions: ['Toxicity', 'Quality', 'PII exposure', 'Confidence'],
  context: 'Existing label and near-duplicates',
  categories: ['Harassment', 'Frustrated tone', 'Safe'],
}
