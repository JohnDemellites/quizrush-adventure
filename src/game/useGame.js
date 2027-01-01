import { computed, reactive, readonly, onUnmounted } from 'vue'
import { buildAdventure, DEFAULT_ADVENTURE } from '../data/adventure.js'
import { DEFAULT_HERO } from '../data/hero.js'
import {
  CRITICAL_TIME_RATIO,
  MAX_SPEED_BONUS_DAMAGE,
  MAX_SPEED_BONUS_POINTS,
  PHASE,
  POINTS_PER_CORRECT,
  POINTS_PER_MONSTER_DEFEATED,
  SCREEN,
  SECONDS_PER_QUESTION,
  TIMING,
} from './constants.js'
import { sfx } from './audio.js'
import { playBattleMusic, playMenuMusic } from './music.js'

const TICK_MS = 100
const SHIELD_STREAK = 2
const MAX_SHIELDS = 2

/**
 * The whole game lives here: one reactive state object plus the handful of
 * actions the screens call. Keeping the rules out of the components means a
 * future multiplayer layer can drive the same actions from server events.
 */
export function useGame({ onProgress, onFinish } = {}) {
  const state = reactive({
    screen: SCREEN.title,
    phase: PHASE.intro,

    adventure: null,
    encounterIndex: 0,
    questionIndex: 0,

    hero: { ...DEFAULT_HERO, hp: DEFAULT_HERO.maxHp, shields: 0 },
    monsterHp: 0,
    monsterMaxHp: 0,

    selectedChoice: null,
    lastResult: null, // 'correct' | 'wrong' | 'timeout'
    feedback: null, // { tone, title, message }
    timeLeft: SECONDS_PER_QUESTION,

    // Presentation flags the battle screen animates on.
    heroAction: null, // 'attack' | 'hurt'
    monsterAction: null, // 'attack' | 'hurt' | 'defeated'
    floatingDamage: null, // { target, amount, critical }
    encounterOutcome: null, // 'defeated' | 'escaped'

    streak: 0,
    bestStreak: 0,
    correctCount: 0,
    wrongCount: 0,
    score: 0,
    defeatedCreatures: [],
    history: [],
    outcome: null, // 'victory' | 'defeat'
  })

  // --- timers -------------------------------------------------------------
  let tickHandle = null
  const sequence = new Set()

  function later(fn, delay) {
    const handle = setTimeout(() => {
      sequence.delete(handle)
      fn()
    }, delay)
    sequence.add(handle)
    return handle
  }

  function clearSequence() {
    sequence.forEach(clearTimeout)
    sequence.clear()
  }

  function stopTimer() {
    if (tickHandle) {
      clearInterval(tickHandle)
      tickHandle = null
    }
  }

  function startTimer() {
    stopTimer()
    state.timeLeft = SECONDS_PER_QUESTION
    tickHandle = setInterval(() => {
      state.timeLeft = Math.max(0, +(state.timeLeft - TICK_MS / 1000).toFixed(2))
      if (state.timeLeft <= 0) {
        stopTimer()
        submitAnswer(null)
      }
    }, TICK_MS)
  }

  onUnmounted(() => {
    stopTimer()
    clearSequence()
    playMenuMusic()
  })

  // --- derived ------------------------------------------------------------
  const currentEncounter = computed(
    () => state.adventure?.encounters[state.encounterIndex] ?? null
  )
  const creature = computed(() => currentEncounter.value?.creature ?? null)
  const currentQuestion = computed(
    () => currentEncounter.value?.questions[state.questionIndex] ?? null
  )
  const totalQuestions = computed(() => state.adventure?.totalQuestions ?? 0)
  const questionNumber = computed(() => currentQuestion.value?.number ?? 0)
  const heroHpRatio = computed(() => state.hero.hp / state.hero.maxHp)
  const monsterHpRatio = computed(() =>
    state.monsterMaxHp ? state.monsterHp / state.monsterMaxHp : 0
  )
  const timeRatio = computed(() => state.timeLeft / SECONDS_PER_QUESTION)
  const isAnswerable = computed(() => state.phase === PHASE.question)
  const accuracy = computed(() => {
    const answered = state.correctCount + state.wrongCount
    return answered ? Math.round((state.correctCount / answered) * 100) : 0
  })

  // --- flow ---------------------------------------------------------------
  function snapshot() {
    return {
      encounterIndex: state.encounterIndex,
      questionIndex: state.questionIndex,
      heroHp: state.hero.hp,
      shields: state.hero.shields,
      monsterHp: state.monsterHp,
      monsterMaxHp: state.monsterMaxHp,
      streak: state.streak,
      bestStreak: state.bestStreak,
      correctCount: state.correctCount,
      wrongCount: state.wrongCount,
      score: state.score,
      defeatedCreatures: [...state.defeatedCreatures],
      history: [...state.history],
    }
  }

  function emitProgress(answer = null) {
    onProgress?.({
      score: state.score,
      correctCount: state.correctCount,
      wrongCount: state.wrongCount,
      gameState: snapshot(),
      answer,
    })
  }

  function startGame(options = {}) {
    clearSequence()
    stopTimer()

    const hero = { ...DEFAULT_HERO, ...(options.hero || {}) }
    state.hero = { ...hero, hp: hero.maxHp, shields: 0 }
    state.adventure = options.adventure || buildAdventure(DEFAULT_ADVENTURE)
    state.encounterIndex = 0
    state.streak = 0
    state.bestStreak = 0
    state.correctCount = 0
    state.wrongCount = 0
    state.score = 0
    state.defeatedCreatures = []
    state.history = []
    state.outcome = null
    state.screen = SCREEN.battle

    if (options.restore) {
      restoreProgress(options.restore)
      return
    }

    beginEncounter()
  }

  function restoreProgress(saved) {
    state.encounterIndex = saved.encounterIndex ?? 0
    state.questionIndex = saved.questionIndex ?? 0
    state.hero.hp = saved.heroHp ?? state.hero.maxHp
    state.hero.shields = saved.shields ?? 0
    state.monsterMaxHp = saved.monsterMaxHp ?? currentEncounter.value?.creature.maxHp ?? 0
    state.monsterHp = saved.monsterHp ?? state.monsterMaxHp
    state.streak = saved.streak ?? 0
    state.bestStreak = saved.bestStreak ?? 0
    state.correctCount = saved.correctCount ?? 0
    state.wrongCount = saved.wrongCount ?? 0
    state.score = saved.score ?? 0
    state.defeatedCreatures = saved.defeatedCreatures ?? []
    state.history = saved.history ?? []
    state.selectedChoice = null
    state.lastResult = null
    state.feedback = null
    state.heroAction = null
    state.monsterAction = null
    state.floatingDamage = null
    state.encounterOutcome = null
    playBattleMusic(currentEncounter.value?.creature.id)
    askQuestion()
  }

  function beginEncounter() {
    const encounter = state.adventure.encounters[state.encounterIndex]
    state.monsterMaxHp = encounter.creature.maxHp
    state.monsterHp = encounter.creature.maxHp
    state.questionIndex = 0
    state.selectedChoice = null
    state.lastResult = null
    state.feedback = null
    state.heroAction = null
    state.monsterAction = null
    state.floatingDamage = null
    state.encounterOutcome = null
    state.phase = PHASE.intro
    sfx.play('encounter')
    playBattleMusic(encounter.creature.id)
  }

  /** Called by the intro card's "Fight!" button. */
  function beginBattle() {
    if (state.phase !== PHASE.intro) return
    askQuestion()
  }

  function askQuestion() {
    state.selectedChoice = null
    state.lastResult = null
    state.feedback = null
    state.heroAction = null
    state.monsterAction = null
    state.floatingDamage = null
    state.phase = PHASE.question
    startTimer()
  }

  /** @param {number|null} choiceIndex null means the timer ran out. */
  function submitAnswer(choiceIndex) {
    if (state.phase !== PHASE.question) return
    stopTimer()

    const question = currentQuestion.value
    const timedOut = choiceIndex === null
    const correct = !timedOut && choiceIndex === question.answer

    state.selectedChoice = choiceIndex
    state.lastResult = correct ? 'correct' : timedOut ? 'timeout' : 'wrong'
    state.phase = PHASE.reveal
    sfx.play(correct ? 'correct' : 'wrong')

    state.history.push({
      questionId: question.id,
      topic: question.topic,
      creature: creature.value.name,
      correct,
      timedOut,
      secondsLeft: state.timeLeft,
    })

    later(() => resolveAttack(correct, timedOut, {
      questionId: question.id,
      choice: choiceIndex,
      correct,
      secondsLeft: state.timeLeft,
    }), TIMING.revealAnswer)
  }

  function resolveAttack(correct, timedOut, answer) {
    state.phase = PHASE.attack

    if (correct) {
      heroStrikes()
    } else {
      monsterStrikes(timedOut)
    }

    emitProgress(answer)
    later(afterAttack, TIMING.attack)
  }

  function heroStrikes() {
    const speedRatio = timeRatio.value
    const critical = speedRatio >= CRITICAL_TIME_RATIO
    const bonusDamage = Math.round(MAX_SPEED_BONUS_DAMAGE * speedRatio)
    const damage = state.hero.attack + bonusDamage

    state.monsterHp = Math.max(0, state.monsterHp - damage)
    state.heroAction = 'attack'
    state.monsterAction = 'hurt'
    state.floatingDamage = { target: 'monster', amount: damage, critical }

    state.correctCount += 1
    state.streak += 1
    state.bestStreak = Math.max(state.bestStreak, state.streak)
    state.score += POINTS_PER_CORRECT + Math.round(MAX_SPEED_BONUS_POINTS * speedRatio)

    let shieldGained = false
    if (state.streak > 0 && state.streak % SHIELD_STREAK === 0 && state.hero.shields < MAX_SHIELDS) {
      state.hero.shields += 1
      shieldGained = true
      sfx.play('shield')
    }

    state.feedback = {
      tone: 'good',
      title: critical ? 'Amazing Answer!' : 'Great Job!',
      message: shieldGained
        ? `You earned an Agimat Shield! ${currentQuestion.value.fact}`
        : currentQuestion.value.fact,
    }
  }

  function monsterStrikes(timedOut) {
    state.monsterAction = 'attack'
    state.wrongCount += 1
    state.streak = 0

    if (state.hero.shields > 0) {
      state.hero.shields -= 1
      state.floatingDamage = { target: 'hero', amount: 0, blocked: true }
      state.heroAction = 'hurt'
      state.feedback = {
        tone: 'blocked',
        title: 'Your shield held!',
        message: `Your Agimat Shield blocked the attack. ${correctAnswerText()}`,
      }
      return
    }

    const damage = creature.value.attack
    state.hero.hp = Math.max(0, state.hero.hp - damage)
    state.heroAction = 'hurt'
    state.floatingDamage = { target: 'hero', amount: damage }

    state.feedback = {
      tone: 'bad',
      title: timedOut ? 'Time is up!' : 'Not quite! Keep trying!',
      message: correctAnswerText(),
    }
  }

  function correctAnswerText() {
    const question = currentQuestion.value
    return `The answer was "${question.choices[question.answer]}". ${question.fact}`
  }

  function afterAttack() {
    state.heroAction = null
    state.monsterAction = null
    state.floatingDamage = null

    if (state.hero.hp <= 0) {
      finishGame('defeat')
      return
    }

    if (state.monsterHp <= 0) {
      endEncounter('defeated')
      return
    }

    const hasMoreQuestions = state.questionIndex + 1 < currentEncounter.value.questions.length
    if (hasMoreQuestions) {
      state.questionIndex += 1
      askQuestion()
      return
    }

    // Questions ran out while the creature is still standing: it slips away.
    endEncounter('escaped')
  }

  function endEncounter(outcome) {
    state.phase = PHASE.encounterEnd
    state.encounterOutcome = outcome

    if (outcome === 'defeated') {
      state.monsterAction = 'defeated'
      state.score += POINTS_PER_MONSTER_DEFEATED
      state.defeatedCreatures.push(creature.value.id)
      sfx.play('victory')
    }

    later(() => {
      if (currentEncounter.value.isFinal) {
        finishGame('victory')
      } else {
        state.encounterIndex += 1
        beginEncounter()
      }
    }, TIMING.encounterOutro)
  }

  function finishGame(outcome) {
    clearSequence()
    stopTimer()
    state.outcome = outcome
    state.screen = SCREEN.results
    playMenuMusic()
    sfx.play(outcome === 'victory' ? 'fanfare' : 'gameover')
    onFinish?.({
      outcome,
      score: state.score,
      correctCount: state.correctCount,
      wrongCount: state.wrongCount,
      gameState: snapshot(),
    })
  }

  function returnToTitle() {
    clearSequence()
    stopTimer()
    state.screen = SCREEN.title
  }

  return {
    state: readonly(state),
    // derived
    currentEncounter,
    creature,
    currentQuestion,
    questionNumber,
    totalQuestions,
    heroHpRatio,
    monsterHpRatio,
    timeRatio,
    isAnswerable,
    accuracy,
    // actions
    startGame,
    beginBattle,
    submitAnswer,
    returnToTitle,
    snapshot,
  }
}
