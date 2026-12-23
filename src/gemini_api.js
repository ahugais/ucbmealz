import { GoogleGenerativeAI } from '@google/generative-ai';
import menu from './meal_data.json';
import { buildPrompt, filterMenu } from './mealPrompt';

const MODEL = 'gemini-flash-latest';

// Asks Gemini for a meal that fits the choices made on the page.
export async function mealPlan(selection) {
  const dishes = filterMenu(menu, selection);
  if (dishes.length === 0) {
    return 'Nothing on the menu matches all of these choices. Try removing one.';
  }

  const genAI = new GoogleGenerativeAI(process.env.REACT_APP_API_KEY);
  const model = genAI.getGenerativeModel({ model: MODEL });
  const result = await model.generateContent(buildPrompt(dishes, selection));
  return result.response.text();
}
