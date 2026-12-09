// Where the site's texts and reference data come from, and common questions about it: shown on
// /about and in /llms.txt, so people and AI assistants get the same account.

export const DATA_SOURCES = [
  { name: 'CrossWire Bible Society KJV module', url: 'https://gitlab.com/crosswire-bible-society/kjv', use: "KJV text with Strong's numbers and Greek morphology", licence: 'Text public domain; module markup GPL' },
  { name: "Open Scriptures Strong's dictionaries", url: 'https://github.com/openscriptures/strongs', use: 'Hebrew and Greek lexicon', licence: 'CC BY-SA' },
  { name: 'scrollmapper/bible_databases', url: 'https://github.com/scrollmapper/bible_databases', use: 'BSB, ASV, YLT, Webster, UKJV, BBE, OEB, JPS, CPDV, Wycliffe and Vulgate texts; OpenBible.info cross-references', licence: 'Each translation’s own licence' },
  { name: 'seven1m/open-bibles', url: 'https://github.com/seven1m/open-bibles', use: 'World English Bible and Darby texts', licence: 'Public domain' },
  { name: 'wldeh/bible-api', url: 'https://github.com/wldeh/bible-api', use: 'Literal Standard Version text', licence: 'CC BY-SA 4.0' },
  { name: 'unfoldingWord on Door43', url: 'https://git.door43.org/unfoldingWord', use: 'ULT and UST texts', licence: 'CC BY-SA 4.0' },
  { name: 'eBible.org', url: 'https://ebible.org/', use: 'World Messianic Bible, Salkinson–Ginsburg Hebrew New Testament and World English Bible Deuterocanon', licence: 'Public domain' },
  { name: 'STEPBible Data (TAHOT)', url: 'https://github.com/STEPBible/STEPBible-Data', use: 'Hebrew Old Testament transliteration', licence: 'CC BY 4.0, STEPBible.org' },
  { name: 'Swete Septuagint digitization (nathans/lxx-swete)', url: 'https://github.com/nathans/lxx-swete', use: 'Greek Septuagint', licence: 'CC BY-SA 4.0' },
  { name: 'Project Gutenberg', url: 'https://www.gutenberg.org/', use: 'Didache (Hitchcock & Brown, 1884) and 1 Enoch (R. H. Charles, 1917)', licence: 'Public domain' },
  { name: 'BibleNLP/ebible', url: 'https://github.com/BibleNLP/ebible', use: 'English–Hebrew verse number mapping, used to renumber the JPS', licence: 'Reference data (verse numbers only)' },
  { name: 'OpenBible.info', url: 'https://www.openbible.info/labs/cross-references/', use: 'Cross-references, ranked by votes', licence: 'CC BY' },
  { name: 'Semantic Scholar, PubMed and Open Library', url: 'https://www.semanticscholar.org/', use: 'Live research results in the verse panel, queried on demand', licence: 'Each service’s own terms' },
] as const;

export const FAQ = [
  {
    question: 'What is Bible Logos?',
    answer: "A free Bible study site. Every word of the King James Version is linked to the Hebrew or Greek word it translates, with its Strong's number, definition and every other verse where it occurs. It also has openly licensed translations to compare, cross-references, guided theme studies and reference indexes.",
  },
  {
    question: 'Is it free, and does it track me?',
    answer: 'It is free, with no accounts, adverts or tracking. Bookmarks, notes, reading plans and reflections are stored only in your browser. When you open a verse’s research panel, its search is sent to Semantic Scholar, PubMed and Open Library.',
  },
  {
    question: "Where do the Hebrew and Greek definitions come from?",
    answer: "From James Strong's Exhaustive Concordance dictionaries (1890), in the Open Scriptures edition: 8,674 Hebrew and 5,523 Greek entries. The KJV's links to them come from the CrossWire Bible Society's Strong's-tagged KJV.",
  },
  {
    question: 'Which translations are included?',
    answer: 'Only translations in the public domain or under an open licence, such as the KJV, Berean Standard Bible, World English Bible, Literal Standard Version, American Standard Version and Young’s Literal Translation. Each one’s licence is shown beneath its text.',
  },
  {
    question: 'How accurate is it?',
    answer: 'The texts come from checksummed sources, but the site is a work in progress: some reference data and verse alignments between translations have not yet been checked. Treat it as a study aid and check important points against a printed Bible.',
  },
] as const;
