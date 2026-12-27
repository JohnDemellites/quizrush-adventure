/** Shared scoring rules used by the solo client and the multiplayer server. */

export const SECONDS_PER_QUESTION = 20
export const MAX_SPEED_BONUS_DAMAGE = 15
export const CRITICAL_TIME_RATIO = 0.6
export const POINTS_PER_CORRECT = 100
export const MAX_SPEED_BONUS_POINTS = 50
export const POINTS_PER_MONSTER_DEFEATED = 150
export const SHIELD_STREAK = 2
export const MAX_SHIELDS = 2
export const HERO_MAX_HP = 100
export const HERO_ATTACK = 30

export function speedRatio(secondsLeft, total = SECONDS_PER_QUESTION) {
  return Math.max(0, Math.min(1, secondsLeft / total))
}

export function scoreCorrectAnswer(secondsLeft) {
  const ratio = speedRatio(secondsLeft)
  return {
    ratio,
    critical: ratio >= CRITICAL_TIME_RATIO,
    damage: HERO_ATTACK + Math.round(MAX_SPEED_BONUS_DAMAGE * ratio),
    points: POINTS_PER_CORRECT + Math.round(MAX_SPEED_BONUS_POINTS * ratio),
  }
}

export function rankPlayers(players) {
  return [...players]
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score
      const aTime = a.completionMs ?? Number.POSITIVE_INFINITY
      const bTime = b.completionMs ?? Number.POSITIVE_INFINITY
      if (aTime !== bTime) return aTime - bTime
      return String(a.name).localeCompare(String(b.name))
    })
    .map((player, index) => ({ ...player, rank: index + 1 }))
}
