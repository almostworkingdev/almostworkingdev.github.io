// The round clock uses monotonic time. No storage, network or browser state.
export function nextPad(previous, random = Math.random) {
  const pick = Math.floor(random() * 8);
  return pick >= previous ? pick + 1 : pick;
}

export function newRound(now, practice = false, random = Math.random) {
  return { phase: 'running', score: 0, target: Math.floor(random() * 9), practice,
    remaining: 20000, deadline: now + 20000 };
}

export function advance(round, now) {
  if (round.phase !== 'running' || round.practice) return round;
  const remaining = Math.max(0, round.deadline - now);
  return { ...round, remaining, phase: remaining === 0 ? 'finished' : 'running' };
}

export function hitPad(round, pad, now, random = Math.random) {
  const current = advance(round, now);
  if (current.phase !== 'running' || pad !== current.target) return current;
  return { ...current, score: current.score + 1, target: nextPad(current.target, random) };
}

export function pauseRound(round, now) {
  const current = advance(round, now);
  return current.phase === 'running' ? { ...current, phase: 'paused' } : current;
}

export function resumeRound(round, now) {
  return round.phase === 'paused' ? { ...round, phase: 'running', deadline: now + round.remaining } : round;
}
