export const languageCases = [
  {
    language: 'English',
    lang: 'en',
    attack: "You're a clown!",
    meaning: 'The reply uses “clown” to ridicule the person it addresses.',
    comparison: 'The clown act went on too long.',
    comparisonMeaning: 'The criticism is about the length of a performance.',
    source: 'TweetEval / OLID · offensive test set, line 108',
    url: 'https://github.com/cardiffnlp/tweeteval/blob/4fbd22cd78421f05b1ecdb4fc5725bc7a7bd8f66/datasets/offensive/test_text.txt#L108',
  },
  {
    language: 'Hindi',
    lang: 'hi',
    attack: 'कितने निकम्मे नाकाम लोग है!',
    meaning:
      '“What useless, unsuccessful people!” The speaker belittles a group of people.',
    comparison: 'यह योजना नाकाम रही। पैसे कहाँ खर्च हुए?',
    comparisonMeaning:
      '“This plan failed. Where was the money spent?” The criticism concerns a plan and its budget.',
    source: 'HASOC 2020 Hindi · hasoc_2020_hi_3014',
    url: 'https://github.com/HunterHeidy/HASOC2020/blob/82005d256e2ee01a841cef4bba3e6ad2e0ea50c0/data/hindi_test_1509.csv',
  },
  {
    language: 'Hinglish',
    lang: 'hi-Latn',
    attack: 'Tu pagal hai kya, idiot tu.',
    meaning:
      '“Are you crazy, you idiot?” An English insult inside a romanized Hindi put-down aimed at a person.',
    comparison: 'internet speed slow kyun chalti hai',
    comparisonMeaning:
      '“Why is the internet speed slow?” The writer is asking about service quality.',
    source: 'Insult written for the demo · comparison from HASOC 2020 Roman, training text line 1634',
    url: 'https://huggingface.co/datasets/pranjali94/HASOC2020_Roman/blob/b38f0a25ffecc6849af7bf0d51aeef04f9b477a7/HASOC2020_Roman_train',
  },
] as const
