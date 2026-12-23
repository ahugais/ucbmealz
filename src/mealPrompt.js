// The names on the buttons are not always the names in the menu data.
const HALL_NAMES = { 'Clark Kerr': 'Clark Kerr Campus' };

const LABELS = {
  Vegan: ['Vegan Option'],
  // everything vegan is vegetarian too, but the menu only labels it as vegan
  Vegetarian: ['Vegetarian Option', 'Vegan Option'],
  'Tree nuts': ['Tree Nuts'],
};

const labelsFor = (option) => LABELS[option] || [option];

// Dishes that match every choice. A choice that was left empty matches everything.
export function filterMenu(menu, { diningHall = [], meal = '', dietaryIncludes = [], dietaryExcludes = [] }) {
  const halls = diningHall.map((hall) => HALL_NAMES[hall] || hall);

  return menu.filter((dish) => {
    const has = (option) => labelsFor(option).some((label) => dish.dietary_restrictions.includes(label));
    return (
      (halls.length === 0 || halls.includes(dish.dining_hall)) &&
      (!meal || dish.meal_period === meal) &&
      dietaryIncludes.every(has) &&
      !dietaryExcludes.some(has)
    );
  });
}

export function buildPrompt(dishes, { calories, protein, carbs, fats }) {
  const targets = [
    calories && `${calories} calories`,
    protein && `${protein} grams of protein`,
    carbs && `${carbs} grams of carbs`,
    fats && `${fats} grams of fat`,
  ].filter(Boolean);

  return [
    'Create one meal using only dishes from this menu, all from the same dining hall and the same meal period:',
    JSON.stringify(dishes),
    targets.length > 0 && `The whole meal should have around ${targets.join(', ')}.`,
    'Name the dining hall and the meal period, then list each dish with its serving size, and the totals.',
    'Answer in simple HTML that fits inside a div, with headings and lists. No Markdown and no code fences.',
  ]
    .filter(Boolean)
    .join('\n');
}
