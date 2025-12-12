export function calculateScore(difficulty='medium', attempts=1){
  // simple scoring as example -> you can replace with your deduction model
  const base = difficulty==='easy' ? 10 : difficulty==='medium' ? 20 : 40
  const penalty = (attempts - 1) * 4
  return Math.max(0, base - penalty)
}
