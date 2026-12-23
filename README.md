# UCBMealz

Meal picks from UC Berkeley's dining halls. Choose a dining hall, a meal, what you do and don't eat, and roughly how much, and it puts a plate together from the menu.

## How it works

1. `scraping/dining_menu_scrape.js` reads the [Berkeley Dining menus](https://dining.berkeley.edu/menus/) and saves every dish, with its labels and nutrition, to `src/meal_data.json`.
2. The page keeps only the dishes that match your choices (`src/mealPrompt.js`).
3. Gemini puts a meal together from what is left (`src/gemini_api.js`).

The menu in the repository is a snapshot from November 2024. Run the scraper for a newer one.

## Run it

You need Node.js and a [Gemini API key](https://aistudio.google.com/apikey).

```bash
npm install
echo "REACT_APP_API_KEY=your-key" > .env
npm start
```

The key ends up in the page itself, so keep this on your own computer. Putting it online needs a small server that holds the key.

## Update the menu

You need Chrome. Run this from the project folder:

```bash
node scraping/dining_menu_scrape.js
```

It scrapes once right away, then again every night at 12:01 AM until you stop it.

## Tests

```bash
npm test
```

## Allergies

The labels come from the dining hall website and can be missing or out of date. If you have an allergy, check with the dining hall.
