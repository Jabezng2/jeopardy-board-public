export { cn } from "cn"

/** "$300", or "-$200" for a negative score (never "$-200"). */
export function formatScore(score: number) {
  return score < 0 ? `-$${Math.abs(score)}` : `$${score}`
}
