import menu from './meal_data.json';
import { buildPrompt, filterMenu } from './mealPrompt';

const halls = (dishes) => [...new Set(dishes.map((dish) => dish.dining_hall))];

test('keeps the whole menu when nothing is selected', () => {
  expect(filterMenu(menu, {})).toHaveLength(menu.length);
});

test.each([
  ['Crossroads', 'Crossroads'],
  ['Cafe 3', 'Cafe 3'],
  ['Clark Kerr', 'Clark Kerr Campus'],
  ['Foothill', 'Foothill'],
])('picks only dishes from %s', (option, name) => {
  expect(halls(filterMenu(menu, { diningHall: [option] }))).toEqual([name]);
});

test('picks only dishes from the selected meal', () => {
  const dishes = filterMenu(menu, { meal: 'Dinner' });
  expect(dishes.length).toBeGreaterThan(0);
  expect(dishes.every((dish) => dish.meal_period === 'Dinner')).toBe(true);
});

test.each([
  ['Milk', 'Milk'],
  ['Gluten', 'Gluten'],
  ['Tree nuts', 'Tree Nuts'],
])('leaves out dishes with %s', (option, label) => {
  expect(menu.some((dish) => dish.dietary_restrictions.includes(label))).toBe(true);
  const dishes = filterMenu(menu, { dietaryExcludes: [option] });
  expect(dishes.length).toBeGreaterThan(0);
  expect(dishes.some((dish) => dish.dietary_restrictions.includes(label))).toBe(false);
});

test('counts vegan dishes as vegetarian, but not the other way around', () => {
  const vegan = filterMenu(menu, { dietaryIncludes: ['Vegan'] });
  const vegetarian = filterMenu(menu, { dietaryIncludes: ['Vegetarian'] });
  expect(vegetarian).toEqual(expect.arrayContaining(vegan));
  expect(vegetarian.length).toBeGreaterThan(vegan.length);
});

test('only mentions the nutrients that were filled in', () => {
  const prompt = buildPrompt([], { calories: '600', protein: '', carbs: '', fats: '20' });
  expect(prompt).toContain('around 600 calories, 20 grams of fat.');
  expect(prompt).not.toContain('protein');
  expect(buildPrompt([], {})).not.toContain('around');
});
