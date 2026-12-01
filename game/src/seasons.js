// seasons.js — the season calendar: four seasons of seven days each.
// Every season rewards one crop with a double sell price, so the choice
// is always "plant what pays now" versus "plant what the season rewards".

export const SEASON_LENGTH = 7;

export const SEASONS = [
  { name: 'Spring', bonus: 'carrot', color: '#7ec850', sky: '#bfe8a8', blurb: 'Spring rain — Carrots sell x2' },
  { name: 'Summer', bonus: 'tomato', color: '#f2b234', sky: '#ffe9a8', blurb: 'Summer sun — Tomatoes sell x2' },
  { name: 'Autumn', bonus: 'pumpkin', color: '#e07b39', sky: '#f6c89a', blurb: 'Autumn harvest — Pumpkins sell x2' },
  { name: 'Winter', bonus: 'sunflower', color: '#7fb3d5', sky: '#cfe4f2', blurb: 'Winter light — Sunflowers sell x2' },
];

export function seasonOf(day) {
  return SEASONS[Math.floor((day - 1) / SEASON_LENGTH) % SEASONS.length];
}

export function seasonIndexOf(day) {
  return Math.floor((day - 1) / SEASON_LENGTH) % SEASONS.length;
}

export function dayInSeason(day) {
  return ((day - 1) % SEASON_LENGTH) + 1;
}

export function daysLeftInSeason(day) {
  return SEASON_LENGTH - dayInSeason(day);
}

// Sell-price multiplier for a crop on a given day: 2 for the season's
// rewarded crop, 1 for everything else.
export function seasonBonusMultiplier(cropId, day) {
  return seasonOf(day).bonus === cropId ? 2 : 1;
}

export function nextSeasonName(day) {
  return SEASONS[(seasonIndexOf(day) + 1) % SEASONS.length].name;
}
