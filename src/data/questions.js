/**
 * Question bank, grouped by the creature that guards each question set.
 *
 * Every question is kid-friendly multiple choice:
 *   id       - stable id, handy later when results are saved per-question
 *   prompt   - the question text
 *   choices  - exactly four options
 *   answer   - index (0-3) of the one correct option
 *   fact     - short "did you know" shown with the feedback
 *   topic    - subject tag, useful for a future teacher report
 *
 * A creature's pool may hold more questions than its encounter uses; the
 * adventure config decides how many are drawn. Swap or translate the text
 * here and the game picks it up without any other change.
 */
export const QUESTION_BANK = {
  tiyanak: [
    {
      id: 'tiyanak-1',
      topic: 'Filipino Language',
      prompt: 'In Filipino, what do we call the word "salamat" in English?',
      choices: ['Sorry', 'Thank you', 'Goodbye', 'Please'],
      answer: 1,
      fact: '"Salamat po" is the extra polite way to say thank you to elders.',
    },
    {
      id: 'tiyanak-2',
      topic: 'Filipino Language',
      prompt: 'Which Filipino word means "friend"?',
      choices: ['Kaibigan', 'Kalusugan', 'Kalabaw', 'Kasaysayan'],
      answer: 0,
      fact: 'The word "kaibigan" comes from "ibig", which means to love or to like.',
    },
    {
      id: 'tiyanak-3',
      topic: 'Filipino Language',
      prompt: 'What is the national language of the Philippines?',
      choices: ['Cebuano', 'Spanish', 'Filipino', 'Ilocano'],
      answer: 2,
      fact: 'Filipino is based mostly on Tagalog, but it borrows words from many languages.',
    },
    {
      id: 'tiyanak-4',
      topic: 'Filipino Language',
      prompt: 'Which polite words do Filipino children add when talking to elders?',
      choices: ['Po and Opo', 'Oo and Hindi', 'Ako and Ikaw', 'Dito and Doon'],
      answer: 0,
      fact: 'Saying "po" and "opo" is a sign of respect called "paggalang".',
    },
  ],

  'white-lady': [
    {
      id: 'white-lady-1',
      topic: 'Folklore',
      prompt: 'In Filipino folklore, what is a "diwata"?',
      choices: ['A giant snake', 'A nature fairy or guardian spirit', 'A flying boat', 'A talking rooster'],
      answer: 1,
      fact: 'Diwatas are said to protect forests, rivers and mountains.',
    },
    {
      id: 'white-lady-2',
      topic: 'Folklore',
      prompt: 'What should you politely say when passing an anthill or a big tree, according to folk belief?',
      choices: ['"Salamat po"', '"Tabi-tabi po"', '"Paalam po"', '"Pasensya na po"'],
      answer: 1,
      fact: '"Tabi-tabi po" asks unseen spirits to step aside so nobody gets disturbed.',
    },
    {
      id: 'white-lady-3',
      topic: 'Folklore',
      prompt: 'In the legend of Maria Makiling, what is Maria Makiling the guardian of?',
      choices: ['A mountain', 'A volcano', 'A lighthouse', 'A cave of gold'],
      answer: 0,
      fact: 'Mount Makiling in Laguna is named after this famous mountain diwata.',
    },
    {
      id: 'white-lady-4',
      topic: 'Folklore',
      prompt: 'Which Filipino legend explains how a fruit with "many eyes" came to be?',
      choices: [
        'The Legend of the Pineapple',
        'The Legend of the Banana',
        'The Legend of the Mango',
        'The Legend of the Coconut',
      ],
      answer: 0,
      fact: 'In the story, a girl named Pina never looked for things herself, so she grew many eyes.',
    },
  ],

  tikbalang: [
    {
      id: 'tikbalang-1',
      topic: 'Philippine History',
      prompt: 'Who is known as the national hero of the Philippines?',
      choices: ['Andres Bonifacio', 'Jose Rizal', 'Apolinario Mabini', 'Emilio Aguinaldo'],
      answer: 1,
      fact: 'Jose Rizal fought with his pen by writing novels about injustice.',
    },
    {
      id: 'tikbalang-2',
      topic: 'Philippine History',
      prompt: 'What day do Filipinos celebrate as Independence Day?',
      choices: ['June 12', 'August 21', 'November 30', 'December 30'],
      answer: 0,
      fact: 'On June 12, 1898, the Philippine flag was waved for the first time in Kawit, Cavite.',
    },
    {
      id: 'tikbalang-3',
      topic: 'Philippine History',
      prompt: 'Which group of islands is the capital city of Manila found in?',
      choices: ['Visayas', 'Mindanao', 'Luzon', 'Palawan'],
      answer: 2,
      fact: 'The Philippines has three main island groups: Luzon, Visayas and Mindanao.',
    },
    {
      id: 'tikbalang-4',
      topic: 'Philippine History',
      prompt: 'What are the colors of the Philippine flag?',
      choices: [
        'Blue, red, white and yellow',
        'Green, white and red',
        'Blue, white and black',
        'Red, yellow and green',
      ],
      answer: 0,
      fact: 'When the red stripe is on top, it means the country is at war.',
    },
  ],

  manananggal: [
    {
      id: 'manananggal-1',
      topic: 'Culture and Traditions',
      prompt: 'What is "bayanihan"?',
      choices: [
        'A harvest dance',
        'Neighbors helping each other, like carrying a house together',
        'A type of woven cloth',
        'A fishing festival',
      ],
      answer: 1,
      fact: 'The classic image of bayanihan is a village lifting a nipa hut together.',
    },
    {
      id: 'manananggal-2',
      topic: 'Culture and Traditions',
      prompt: 'Which Filipino dance uses two bamboo poles tapped on the ground?',
      choices: ['Tinikling', 'Pandanggo', 'Singkil', 'Itik-itik'],
      answer: 0,
      fact: 'Tinikling copies the way a tikling bird hops away from bamboo traps.',
    },
    {
      id: 'manananggal-3',
      topic: 'Culture and Traditions',
      prompt: 'What is the respectful Filipino gesture of taking an elder\'s hand to your forehead called?',
      choices: ['Mano po', 'Harana', 'Pakikisama', 'Salubong'],
      answer: 0,
      fact: '"Mano" comes from the Spanish word for hand, and it asks for a blessing.',
    },
    {
      id: 'manananggal-4',
      topic: 'Culture and Traditions',
      prompt: 'Which food is the famous Filipino dish cooked with vinegar, soy sauce and garlic?',
      choices: ['Adobo', 'Halo-halo', 'Lumpia', 'Bibingka'],
      answer: 0,
      fact: 'Vinegar helps adobo last a long time, even without a refrigerator.',
    },
  ],

  kapre: [
    {
      id: 'kapre-1',
      topic: 'General Knowledge',
      prompt: 'What is the national tree of the Philippines, often linked with the kapre?',
      choices: ['Acacia', 'Narra', 'Mango tree', 'Balete'],
      answer: 1,
      fact: 'Narra wood is strong and reddish, and the tree can live for many decades.',
    },
    {
      id: 'kapre-2',
      topic: 'General Knowledge',
      prompt: 'Which eagle is the national bird of the Philippines?',
      choices: ['Philippine Eagle', 'Golden Eagle', 'Bald Eagle', 'Harpy Eagle'],
      answer: 0,
      fact: 'The Philippine Eagle is one of the largest eagles in the world, and it is endangered.',
    },
    {
      id: 'kapre-3',
      topic: 'General Knowledge',
      prompt: 'About how many islands does the Philippines have?',
      choices: ['About 100', 'About 700', 'More than 7,000', 'Exactly 50'],
      answer: 2,
      fact: 'The Philippines has over 7,600 islands, and many of them have no people living on them.',
    },
    {
      id: 'kapre-4',
      topic: 'General Knowledge',
      prompt: 'Which sea creature, the world\'s smallest, was discovered in Philippine waters?',
      choices: ['Dwarf pygmy goby', 'Clownfish', 'Seahorse', 'Blue tang'],
      answer: 0,
      fact: 'The dwarf pygmy goby is smaller than a one-peso coin.',
    },
  ],

  // Bonus creature: already has a question set so it can be dropped into the
  // adventure (or a future teacher-made quiz) without new code.
  aswang: [
    {
      id: 'aswang-1',
      topic: 'Folklore',
      prompt: 'In folk stories, which plant is said to drive an aswang away?',
      choices: ['Garlic (bawang)', 'Onion (sibuyas)', 'Ginger (luya)', 'Pepper (paminta)'],
      answer: 0,
      fact: 'Old stories say bawang, salt and ash were hung by doors for protection.',
    },
    {
      id: 'aswang-2',
      topic: 'Folklore',
      prompt: 'Folklore says you can spot an aswang by looking at your reflection in its eyes. How do you appear?',
      choices: ['Upside down', 'Very tall', 'Invisible', 'In color'],
      answer: 0,
      fact: 'Folklore is a way communities taught lessons and shared warnings long ago.',
    },
    {
      id: 'aswang-3',
      topic: 'Folklore',
      prompt: 'Which province is most famous for aswang stories and even holds a festival about them?',
      choices: ['Capiz', 'Batanes', 'Benguet', 'Sulu'],
      answer: 0,
      fact: 'Capiz holds an Aswang Festival to celebrate its stories, not to scare people.',
    },
    {
      id: 'aswang-4',
      topic: 'Folklore',
      prompt: 'What do we call stories passed down by word of mouth from grandparents to children?',
      choices: ['Folklore', 'Science', 'Journalism', 'Arithmetic'],
      answer: 0,
      fact: 'Folklore keeps a community\'s beliefs and lessons alive across generations.',
    },
  ],
}

export function getQuestionPool(creatureId) {
  return QUESTION_BANK[creatureId] ?? []
}

export const TOTAL_QUESTIONS_AVAILABLE = Object.values(QUESTION_BANK).reduce(
  (total, pool) => total + pool.length,
  0
)
