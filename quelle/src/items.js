export const ITEMS = [
  { id: 'gruen', slot: 'color', name: 'Froschgrün', price: 15, main: '#4fae5a', dark: '#2f7d43' },
  { id: 'lila', slot: 'color', name: 'Lila', price: 15, main: '#9a63d8', dark: '#6b3da6' },
  { id: 'pink', slot: 'color', name: 'Pink', price: 15, main: '#f277a8', dark: '#c24a7f' },
  { id: 'gold', slot: 'color', name: 'Gold', price: 30, main: '#f0b429', dark: '#b97d10' },
  { id: 'kappe', slot: 'hat', name: 'Kappe', price: 20 },
  { id: 'party', slot: 'hat', name: 'Partyhut', price: 25 },
  { id: 'koch', slot: 'hat', name: 'Kochmütze', price: 35 },
  { id: 'propeller', slot: 'hat', name: 'Propellermütze', price: 45 },
  { id: 'krone', slot: 'hat', name: 'Krone', price: 60 },
  { id: 'brille', slot: 'extra', name: 'Sonnenbrille', price: 20 },
  { id: 'bart', slot: 'extra', name: 'Schnurrbart', price: 30 },
  { id: 'umhang', slot: 'extra', name: 'Umhang', price: 50 },
];
export const ITEM = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
