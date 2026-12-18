// The fox across the table. Her play is readable on purpose: she wins
// with the cheapest card that does the job, sheds her weakest card when
// a trick is lost, guards her trump, and leads low early and high when
// the round is on the line. The tell line under her portrait says what
// she is guarding, so a careful player can counter her.

import { legalPlays, trickWinner } from './trick-rules.js';
import { suitById } from './suits.js';

function byValue(a, b) {
  return a.value - b.value;
}

export function chooseFoxCard(state) {
  const hand = state.foxHand;
  const lead = state.trick.leader === 'player' ? state.trick.playerCard : null;
  const legal = legalPlays(hand, lead);
  const trumpId = state.trump.id;

  if (!lead) return chooseFoxLead(state, legal);

  const winners = legal
    .filter((card) => trickWinner(lead, card, trumpId) === 'follow')
    .sort(byValue);
  const plainWinners = winners.filter((card) => card.suit !== trumpId);
  const trickWorth = lead.value;

  // Win cheaply when the trick carries real petals.
  if (plainWinners.length > 0 && (trickWorth >= 4 || state.round >= 2)) {
    return plainWinners[0];
  }
  // Spend a small trump only on a fat trick, or late in the match.
  const trumpWinners = winners.filter((card) => card.suit === trumpId);
  if (trumpWinners.length > 0 && (trickWorth >= 7 || state.foxPetals < state.playerPetals - 12)) {
    return trumpWinners[0];
  }
  if (winners.length > 0 && state.trickNumber >= 7) return winners[0];

  // Shed the weakest card that is not trump.
  const sheds = legal.filter((card) => card.suit !== trumpId).sort(byValue);
  if (sheds.length > 0) return sheds[0];
  return legal.slice().sort(byValue)[0];
}

function chooseFoxLead(state, legal) {
  const trumpId = state.trump.id;
  const plain = legal.filter((card) => card.suit !== trumpId).sort(byValue);
  const lateRound = state.trickNumber >= 6;
  const behind = state.foxPetals < state.playerPetals;

  if (lateRound && plain.length > 0) {
    // Press with a high plain card while there is still time to bank it.
    return plain[plain.length - 1];
  }
  if (behind && state.round >= 3) {
    const trumps = legal.filter((card) => card.suit === trumpId).sort(byValue);
    if (trumps.length > 0 && trumps[trumps.length - 1].value >= 7) {
      return trumps[trumps.length - 1];
    }
  }
  if (plain.length > 0) {
    // Lead from her longest plain suit, low, to feel out your hand.
    const counts = {};
    for (const card of plain) counts[card.suit] = (counts[card.suit] || 0) + 1;
    const longest = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0];
    return plain.find((card) => card.suit === longest) || plain[0];
  }
  return legal.slice().sort(byValue)[0];
}

// One honest line about the fox's hand, shown under her portrait.
export function foxTell(state) {
  const hand = state.foxHand;
  const trumpId = state.trump.id;
  const bigTrump = hand.some((card) => card.suit === trumpId && card.value >= 7);
  if (state.peeked) return 'Her hand is face up: read it and counter.';
  if (bigTrump) return 'The fox guards a big ' + suitById(trumpId).name + ' trump.';
  const counts = {};
  for (const card of hand) counts[card.suit] = (counts[card.suit] || 0) + 1;
  const missing = ['sun', 'leaf', 'drop', 'star'].filter((id) => !counts[id]);
  if (missing.length > 0 && state.round >= 2) {
    return 'The fox looks short on ' + suitById(missing[0]).name + '.';
  }
  const high = hand.filter((card) => card.value >= 8).length;
  if (high >= 2) return 'The fox is sitting on high cards.';
  if (state.foxPetals > state.playerPetals + 10) return 'The fox is ahead and playing safe.';
  return 'The fox watches your hand, ears up.';
}
