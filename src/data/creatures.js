/**
 * The bestiary. Each creature carries its own stats, story and look so new
 * enemies only need an entry here plus a question set in questions.js.
 *
 *   maxHp    - health for the encounter
 *   attack   - damage dealt to the hero on a wrong answer
 *   art      - key used by CreatureArt.vue to pick the illustration
 *   palette  - drives the arena lighting and HP bar colors
 */
export const CREATURES = {
  tiyanak: {
    id: 'tiyanak',
    name: 'Tiyanak',
    title: 'The Crying Trickster',
    maxHp: 60,
    attack: 12,
    art: 'tiyanak',
    taunt: 'Wahh! Wahh! Come closer... if you dare!',
    lore: 'A creature that cries like a lost baby to lure kind travelers deeper into the forest. It is tricky, but it is no match for a clever mind.',
    palette: {
      primary: '#ff9f68',
      secondary: '#ffd6a5',
      sky: ['#2c1a4d', '#5b3a7a', '#c97ba0'],
      ground: '#3d2352',
    },
  },

  'white-lady': {
    id: 'white-lady',
    name: 'White Lady',
    title: 'The Whispering Spirit',
    maxHp: 60,
    attack: 14,
    art: 'white-lady',
    taunt: 'Shhh... answer softly, little adventurer.',
    lore: 'A gentle, sorrowful ghost in a flowing white gown who drifts along quiet roads at night. She tests travelers with riddles about old legends.',
    palette: {
      primary: '#9ad7ff',
      secondary: '#e8f6ff',
      sky: ['#101a3a', '#28406e', '#7aa7d9'],
      ground: '#1b2a4d',
    },
  },

  tikbalang: {
    id: 'tikbalang',
    name: 'Tikbalang',
    title: 'Guardian of the Crossroads',
    maxHp: 60,
    attack: 16,
    art: 'tikbalang',
    taunt: 'Neigh! Lose your way, and lose the battle!',
    lore: 'A tall creature with the body of a person and the head of a horse. It makes travelers walk in circles, unless they wear their shirt inside out!',
    palette: {
      primary: '#ffc94d',
      secondary: '#ffe9a8',
      sky: ['#20123d', '#4b2a5e', '#a65d7a'],
      ground: '#331e4a',
    },
  },

  manananggal: {
    id: 'manananggal',
    name: 'Manananggal',
    title: 'The Winged Half',
    maxHp: 60,
    attack: 18,
    art: 'manananggal',
    taunt: 'My wings are fast. Are your answers faster?',
    lore: 'A fearsome creature with bat-like wings that can split its body in two and fly over rooftops at night. Brave kids keep it away with knowledge.',
    palette: {
      primary: '#ff7bb0',
      secondary: '#ffd0e4',
      sky: ['#160b2e', '#3a1550', '#8a2a63'],
      ground: '#27113f',
    },
  },

  kapre: {
    id: 'kapre',
    name: 'Kapre',
    title: 'Giant of the Ancient Tree',
    maxHp: 60,
    attack: 20,
    art: 'kapre',
    taunt: 'Hmmm. You are small... but clever. Show me.',
    lore: 'A giant who sits in the branches of old balete and narra trees, smoking a huge pipe. Befriend a kapre and it will guard the forest with you.',
    palette: {
      primary: '#7ddf8f',
      secondary: '#d6ffdd',
      sky: ['#0f2219', '#1e4733', '#4e8c5a'],
      ground: '#15301f',
    },
  },

  aswang: {
    id: 'aswang',
    name: 'Aswang',
    title: 'The Shape-Shifter',
    maxHp: 60,
    attack: 20,
    art: 'aswang',
    taunt: 'I can be anything. Can you be correct?',
    lore: 'A shape-shifter from Visayan stories that can look like a dog, a bird, or even a neighbor. Only sharp eyes and sharp minds can see through it.',
    palette: {
      primary: '#c08bff',
      secondary: '#ecdcff',
      sky: ['#19102e', '#3b2160', '#6f3f9c'],
      ground: '#221544',
    },
  },
}

export function getCreature(id) {
  return CREATURES[id]
}

export const BESTIARY = Object.values(CREATURES)
