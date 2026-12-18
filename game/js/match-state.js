// Match flow: three rounds of eight tricks, first to sixty petals, and
// a heart lost by whoever drops a round. Garden charms bend one trick
// each: Peek turns the fox's hand face up, Swap trades a card with the
// draw pile, Double makes the next trick pay twice.

import { dealRound, makeRng, sortHand, TRICKS_PER_ROUND } from './deck.js';
import { trumpForRound } from './suits.js';
import {
  PETAL_TARGET,
  ROUND_WIN_BONUS,
  isLegalPlay,
  trickPetals,
  trickWinner,
  explainTrick,
} from './trick-rules.js';
import { chooseFoxCard } from './opponent-ai.js';

export function createMatch(seed) {
  const state = {
    rng: makeRng(seed || 20261218),
    screen: 'title',
    phase: 'title',
    round: 1,
    trickNumber: 1,
    trump: trumpForRound(1),
    playerHand: [],
    foxHand: [],
    drawPile: [],
    trick: { leader: 'player', playerCard: null, foxCard: null },
    playerPetals: 0,
    foxPetals: 0,
    playerHearts: 3,
    foxHearts: 3,
    playerTricks: 0,
    foxTricks: 0,
    charms: { peek: 1, swap: 1, double: 1 },
    peeked: false,
    doubled: false,
    swapArmed: false,
    message: '',
    banner: '',
    bannerKind: '',
    lastResult: null,
    winner: null,
    selected: 0,
    timer: 0,
    pending: '',
    particles: [],
    flyers: [],
    shake: 0,
    time: 0,
    dealAnim: 0,
  };
  return state;
}

export function startMatch(state) {
  state.round = 1;
  state.playerPetals = 0;
  state.foxPetals = 0;
  state.playerHearts = 3;
  state.foxHearts = 3;
  state.charms = { peek: 1, swap: 1, double: 1 };
  state.winner = null;
  startRound(state, 'player');
}

export function startRound(state, leader) {
  const dealt = dealRound(state.rng);
  state.playerHand = dealt.playerHand;
  state.foxHand = dealt.foxHand;
  state.drawPile = dealt.drawPile;
  state.trump = trumpForRound(state.round);
  state.trickNumber = 1;
  state.playerTricks = 0;
  state.foxTricks = 0;
  state.peeked = false;
  state.doubled = false;
  state.swapArmed = false;
  state.trick = { leader, playerCard: null, foxCard: null };
  state.screen = 'play';
  state.phase = 'deal';
  state.dealAnim = 0;
  state.banner = 'ROUND ' + state.round + ' - TRUMP IS ' + state.trump.name;
  state.bannerKind = 'round';
  state.message = leader === 'player' ? 'You lead. Pick a card.' : 'The fox leads this round.';
  state.selected = 0;
  state.timer = 0.9;
  state.pending = 'afterDeal';
}

export function leadCardOf(state) {
  if (state.trick.leader === 'player') return state.trick.playerCard;
  return state.trick.foxCard;
}

export function playerPlayCard(state, index) {
  if (state.phase !== 'awaitPlayer') return false;
  const card = state.playerHand[index];
  if (!card) return false;
  if (state.swapArmed) return swapPlayerCard(state, index);
  const lead = state.trick.leader === 'fox' ? state.trick.foxCard : null;
  if (!isLegalPlay(state.playerHand, card, lead)) {
    state.message = 'Follow ' + lead.suit.toUpperCase() + ' if you can!';
    state.shake = 0.35;
    return false;
  }
  state.playerHand.splice(index, 1);
  state.trick.playerCard = card;
  state.selected = Math.max(0, Math.min(state.selected, state.playerHand.length - 1));
  if (state.trick.leader === 'player') {
    state.phase = 'foxThinking';
    state.timer = 0.75;
    state.pending = 'foxResponds';
    state.message = 'The fox studies your card...';
  } else {
    resolveTrick(state);
  }
  return true;
}

export function foxTakeTurn(state) {
  const card = chooseFoxCard(state);
  const index = state.foxHand.indexOf(card);
  if (index >= 0) state.foxHand.splice(index, 1);
  state.trick.foxCard = card;
  if (state.trick.leader === 'fox') {
    state.phase = 'awaitPlayer';
    state.message = 'Fox led ' + card.value + ' ' + card.suit.toUpperCase() + '. Follow suit!';
  } else {
    resolveTrick(state);
  }
  return card;
}

export function resolveTrick(state) {
  const lead = leadCardOf(state);
  const follow = state.trick.leader === 'player' ? state.trick.foxCard : state.trick.playerCard;
  const side = trickWinner(lead, follow, state.trump.id);
  const winner = side === 'lead' ? state.trick.leader : otherSide(state.trick.leader);
  const scored = trickPetals(lead, follow, state.trump.id, state.doubled);
  if (winner === 'player') {
    state.playerPetals += scored.total;
    state.playerTricks += 1;
  } else {
    state.foxPetals += scored.total;
    state.foxTricks += 1;
  }
  state.lastResult = {
    winner,
    petals: scored.total,
    bonusLabel: scored.bonus.label,
    doubled: scored.doubled,
    why: explainTrick(lead, follow, state.trump.id),
  };
  state.banner = (winner === 'player' ? 'YOU WIN THIS TRICK +' : 'FOX TAKES THE TRICK +') + scored.total;
  state.bannerKind = winner;
  state.message = state.lastResult.why +
    (scored.bonus.label ? ' - ' + scored.bonus.label : '') +
    (scored.doubled ? ' - DOUBLED' : '');
  state.doubled = false;
  state.phase = 'trickShow';
  state.timer = 1.25;
  state.pending = 'afterTrick';
  return state.lastResult;
}

export function advanceAfterTrick(state) {
  const winner = state.lastResult.winner;
  drawUp(state);
  if (matchDecided(state)) return finishMatch(state);
  if (state.trickNumber >= TRICKS_PER_ROUND) return finishRound(state);
  state.trickNumber += 1;
  state.trick = { leader: winner, playerCard: null, foxCard: null };
  state.banner = '';
  if (winner === 'fox') {
    state.phase = 'foxThinking';
    state.timer = 0.7;
    state.pending = 'foxLeads';
    state.message = 'The fox leads the next trick.';
  } else {
    state.phase = 'awaitPlayer';
    state.message = 'Your lead. Set the suit.';
  }
  return null;
}

function drawUp(state) {
  if (state.drawPile.length > 0) state.playerHand.push(state.drawPile.pop());
  if (state.drawPile.length > 0) state.foxHand.push(state.drawPile.pop());
  state.playerHand = sortHand(state.playerHand);
}

export function finishRound(state) {
  let roundWinner = null;
  if (state.playerTricks > state.foxTricks) roundWinner = 'player';
  else if (state.foxTricks > state.playerTricks) roundWinner = 'fox';
  if (roundWinner === 'player') {
    state.playerPetals += ROUND_WIN_BONUS;
    state.foxHearts -= 1;
  } else if (roundWinner === 'fox') {
    state.foxPetals += ROUND_WIN_BONUS;
    state.playerHearts -= 1;
  }
  state.lastResult = { winner: roundWinner, petals: ROUND_WIN_BONUS, roundEnd: true };
  state.banner = roundWinner === 'player'
    ? 'ROUND YOURS +' + ROUND_WIN_BONUS + ' PETALS'
    : roundWinner === 'fox'
      ? 'FOX TAKES THE ROUND +' + ROUND_WIN_BONUS
      : 'ROUND TIED - NO HEART LOST';
  state.bannerKind = roundWinner || 'round';
  state.message = 'Tricks ' + state.playerTricks + ' to ' + state.foxTricks + '.';
  // A fresh charm each round, so a comeback is always one trick away.
  const charmNames = ['peek', 'swap', 'double'];
  state.charms[charmNames[Math.floor(state.rng() * 3)]] += 1;
  state.phase = 'roundEnd';
  state.timer = 1.8;
  state.pending = 'afterRound';
  return roundWinner;
}

export function advanceAfterRound(state) {
  if (matchDecided(state) || state.round >= 3) return finishMatch(state);
  state.round += 1;
  startRound(state, state.round % 2 === 0 ? 'fox' : 'player');
  return null;
}

export function matchDecided(state) {
  if (state.playerPetals >= PETAL_TARGET || state.foxPetals >= PETAL_TARGET) return true;
  if (state.playerHearts <= 0 || state.foxHearts <= 0) return true;
  return false;
}

export function finishMatch(state) {
  if (state.playerPetals !== state.foxPetals) {
    state.winner = state.playerPetals > state.foxPetals ? 'player' : 'fox';
  } else {
    state.winner = state.playerHearts >= state.foxHearts ? 'player' : 'fox';
  }
  if (state.foxHearts <= 0) state.winner = 'player';
  if (state.playerHearts <= 0) state.winner = 'fox';
  state.screen = state.winner === 'player' ? 'win' : 'lose';
  state.phase = state.screen;
  state.banner = '';
  return state.winner;
}

export function usePeekCharm(state) {
  if (state.charms.peek <= 0 || state.peeked || state.screen !== 'play') return false;
  state.charms.peek -= 1;
  state.peeked = true;
  state.message = 'Peek! Her whole hand is face up this round.';
  return true;
}

export function useDoubleCharm(state) {
  if (state.charms.double <= 0 || state.doubled || state.screen !== 'play') return false;
  state.charms.double -= 1;
  state.doubled = true;
  state.message = 'Double! This trick pays twice to its winner.';
  return true;
}

export function armSwapCharm(state) {
  if (state.charms.swap <= 0 || state.screen !== 'play') return false;
  state.swapArmed = !state.swapArmed;
  state.message = state.swapArmed ? 'Swap: click a card to trade it with the pile.' : 'Swap cancelled.';
  return true;
}

function swapPlayerCard(state, index) {
  if (state.drawPile.length === 0) return false;
  state.charms.swap -= 1;
  state.swapArmed = false;
  const traded = state.playerHand[index];
  state.playerHand[index] = state.drawPile.pop();
  state.drawPile.unshift(traded);
  state.playerHand = sortHand(state.playerHand);
  state.message = 'Swapped. Fresh card, fresh plan.';
  return true;
}

export function otherSide(side) {
  return side === 'player' ? 'fox' : 'player';
}
