import { getCreature } from './creatures.js'
import { getQuestionPool } from './questions.js'

/**
 * The default solo adventure: five encounters, two questions each, ten
 * questions in total.
 *
 * buildAdventure() is the single seam between "where the quiz came from" and
 * "how the battle plays". Teacher quizzes are converted with
 * buildAdventureFromQuiz() into the same encounter shape.
 */
export const DEFAULT_ADVENTURE = {
  id: 'alamat-adventure',
  title: 'Alamat Adventure',
  subtitle: 'Journey through Philippine folklore',
  encounters: [
    { creatureId: 'tiyanak', questionCount: 2 },
    { creatureId: 'white-lady', questionCount: 2 },
    { creatureId: 'tikbalang', questionCount: 2 },
    { creatureId: 'manananggal', questionCount: 2 },
    { creatureId: 'kapre', questionCount: 2 },
  ],
}

function pickQuestions(pool, count, shuffle) {
  const source = shuffle ? shuffleArray(pool) : pool
  return source.slice(0, count)
}

function shuffleArray(items) {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function numberQuestions(encounters) {
  let questionNumber = 0
  return encounters.map((encounter, index) => ({
    ...encounter,
    index,
    isFinal: index === encounters.length - 1,
    questions: encounter.questions.map((question) => {
      questionNumber += 1
      return { ...question, number: questionNumber }
    }),
  }))
}

/**
 * Turns an adventure definition into ready-to-play encounters with their
 * creature data and question list attached.
 */
export function buildAdventure(definition = DEFAULT_ADVENTURE, { shuffleQuestions = true } = {}) {
  const encounters = definition.encounters.map((entry) => {
    const creature = getCreature(entry.creatureId)
    const questions = pickQuestions(
      getQuestionPool(entry.creatureId),
      entry.questionCount,
      shuffleQuestions
    )
    return { creature, questions }
  })

  const numbered = numberQuestions(encounters)
  return {
    id: definition.id,
    title: definition.title,
    subtitle: definition.subtitle,
    encounters: numbered,
    totalQuestions: numbered.reduce((sum, encounter) => sum + encounter.questions.length, 0),
  }
}

/** Convert a teacher quiz snapshot into the same adventure shape the battle uses. */
export function buildAdventureFromQuiz(snapshot) {
  const encounters = (snapshot.encounters || []).map((entry) => ({
    creature: getCreature(entry.creatureId),
    questions: (entry.questions || []).map((question) => ({
      ...question,
      topic: question.topic || 'Quiz',
      fact: question.fact || '',
    })),
  }))

  const numbered = numberQuestions(encounters)
  return {
    id: snapshot.id,
    title: snapshot.title,
    subtitle: snapshot.description || 'Teacher quiz adventure',
    encounters: numbered,
    totalQuestions: numbered.reduce((sum, encounter) => sum + encounter.questions.length, 0),
  }
}
