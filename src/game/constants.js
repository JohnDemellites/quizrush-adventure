/** Tunable game rules, kept in one place so balancing is a one-file job. */

export {
  SECONDS_PER_QUESTION,
  MAX_SPEED_BONUS_DAMAGE,
  CRITICAL_TIME_RATIO,
  POINTS_PER_CORRECT,
  MAX_SPEED_BONUS_POINTS,
  POINTS_PER_MONSTER_DEFEATED,
} from '../../shared/rules.js'

/** Animation beats, in milliseconds. */
export const TIMING = {
  revealAnswer: 900, // how long the right/wrong highlight shows before the attack
  attack: 1500, // attack animation + damage numbers
  encounterOutro: 1800, // "monster defeated / escaped" banner
}

/** Phases the battle screen can be in. */
export const PHASE = {
  intro: 'intro', // creature appears, lore card
  question: 'question', // waiting for the student's answer
  reveal: 'reveal', // answer highlighted
  attack: 'attack', // someone is swinging
  encounterEnd: 'encounter-end', // monster defeated or escaped
}

/** Top-level screens. */
export const SCREEN = {
  title: 'title',
  battle: 'battle',
  results: 'results',
}
