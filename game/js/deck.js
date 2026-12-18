// Deck building and dealing. A card is a plain { suit, value } pair; the
// deck holds every suit at values 1 to 9, thirty-six cards in all.

import { SUITS } from './suits.js';

export const HAND_SIZE = 5;
export const TRICKS_PER_ROUND = 8;

export function makeRng(seed) {
  let state = (seed >>> 0) || 123456789;
  return function nextRandom() {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };
}

export function makeDeck() {
  const deck = [];
  for (const suit of SUITS) {
    for (let value = 1; value <= 9; value++) {
      deck.push({ suit: suit.id, value });
    }
  }
  return deck;
}

export function shuffleDeck(deck, rng) {
  const cards = deck.slice();
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const held = cards[i];
    cards[i] = cards[j];
    cards[j] = held;
  }
  return cards;
}

export function sortHand(hand) {
  const order = { sun: 0, leaf: 1, drop: 2, star: 3 };
  return hand.slice().sort((a, b) => {
    if (order[a.suit] !== order[b.suit]) return order[a.suit] - order[b.suit];
    return a.value - b.value;
  });
}

// Deal a fresh round: five cards each, the rest stays as the draw pile
// both players refill from after every trick.
export function dealRound(rng) {
  const pile = shuffleDeck(makeDeck(), rng);
  const playerHand = sortHand(pile.splice(0, HAND_SIZE));
  const foxHand = pile.splice(0, HAND_SIZE);
  return { playerHand, foxHand, drawPile: pile };
}

export function cardName(card) {
  return card.value + ' of ' + card.suit.toUpperCase();
}
