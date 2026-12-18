// Empty starter form: all medicine and schedule data is entered by the signed-in user.
export const BLANK_DRAFT = {
  name: '', dose: '1 Tablet', timesPerDay: 'Morning (8:00 AM)',
  quantity: '30', unit: 'tablets', food: 'After Food', unsure: [],
};

export const TIME_SLOTS = [
  'Morning (8:00 AM)', 'Afternoon (1:00 PM)', 'Evening (6:00 PM)', 'Night (9:00 PM)',
];

export const LOW_STOCK_LIMIT = 5;
