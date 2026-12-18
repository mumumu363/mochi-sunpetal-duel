// The rules of a single trick. The leader sets the suit; the follower
// must follow that suit if they can. Trump beats the led suit, and the
// higher value wins inside a suit. Winning a trick banks petals, and
// two cards that pair or run together bank a bonus on top.

export const PETAL_TARGET = 60;
export const ROUND_WIN_BONUS = 6;
export const PAIR_BONUS = 4;
export const RUN_BONUS = 3;
export const TRUMP_BONUS = 2;

export function legalPlays(hand, leadCard) {
  if (!leadCard) return hand.slice();
  const following = hand.filter((card) => card.suit === leadCard.suit);
  return following.length > 0 ? following : hand.slice();
}

export function isLegalPlay(hand, card, leadCard) {
  return legalPlays(hand, leadCard).includes(card);
}

// Returns 'lead' or 'follow': whose card takes the trick.
export function trickWinner(leadCard, followCard, trumpId) {
  if (followCard.suit === leadCard.suit) {
    return followCard.value > leadCard.value ? 'follow' : 'lead';
  }
  if (followCard.suit === trumpId) return 'follow';
  return 'lead';
}

export function comboBonus(leadCard, followCard, trumpId) {
  if (leadCard.value === followCard.value) {
    return { petals: PAIR_BONUS, label: 'PAIR BONUS +' + PAIR_BONUS };
  }
  if (Math.abs(leadCard.value - followCard.value) === 1) {
    return { petals: RUN_BONUS, label: 'RUN BONUS +' + RUN_BONUS };
  }
  const trumpPlayed =
    (leadCard.suit === trumpId) !== (followCard.suit === trumpId);
  if (trumpPlayed) {
    return { petals: TRUMP_BONUS, label: 'TRUMP SNATCH +' + TRUMP_BONUS };
  }
  return { petals: 0, label: '' };
}

// Petals banked by the trick winner: half the two values, rounded up,
// plus any combo bonus, doubled when a Double charm is riding on it.
export function trickPetals(leadCard, followCard, trumpId, doubled) {
  const base = Math.ceil((leadCard.value + followCard.value) / 2);
  const bonus = comboBonus(leadCard, followCard, trumpId);
  const total = (base + bonus.petals) * (doubled ? 2 : 1);
  return { base, bonus, total, doubled: Boolean(doubled) };
}

export function explainTrick(leadCard, followCard, trumpId) {
  const winner = trickWinner(leadCard, followCard, trumpId);
  const winning = winner === 'lead' ? leadCard : followCard;
  if (winning.suit === trumpId && leadCard.suit !== trumpId) {
    return 'Trump takes it';
  }
  if (followCard.suit !== leadCard.suit) {
    return 'Off-suit cannot win';
  }
  return 'Higher ' + leadCard.suit.toUpperCase() + ' takes it';
}
