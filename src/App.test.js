import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import App from './App';

jest.mock('@google/generative-ai', () => ({ GoogleGenerativeAI: jest.fn() }));

const generateContent = jest.fn();

beforeEach(() => {
  process.env.REACT_APP_API_KEY = 'test';
  generateContent.mockReset();
  generateContent.mockResolvedValue({ response: { text: () => '<p>Tofu bowl</p>' } });
  GoogleGenerativeAI.mockImplementation(() => ({ getGenerativeModel: () => ({ generateContent }) }));
});

test('asks for nothing until the button is clicked', () => {
  render(<App />);
  expect(generateContent).not.toHaveBeenCalled();
});

test('sends only the dishes that match the choices', async () => {
  render(<App />);
  fireEvent.click(screen.getByLabelText('Foothill'));
  fireEvent.click(screen.getByLabelText('Dinner'));
  fireEvent.click(screen.getByLabelText('Vegetarian'));
  fireEvent.click(screen.getByLabelText('Milk'));
  fireEvent.click(screen.getByText('Generate Meal'));

  expect(await screen.findByText('Tofu bowl')).toBeInTheDocument();
  const prompt = generateContent.mock.calls[0][0];
  const dishes = JSON.parse(prompt.split('\n')[1]);
  expect(dishes.length).toBeGreaterThan(0);
  dishes.forEach((dish) => {
    expect(dish.dining_hall).toBe('Foothill');
    expect(dish.meal_period).toBe('Dinner');
    expect(dish.dietary_restrictions).not.toContain('Milk');
  });
  await waitFor(() => expect(screen.getByLabelText('Foothill')).not.toBeChecked());
});

test('says so when no dish matches', async () => {
  render(<App />);
  fireEvent.click(screen.getByLabelText('Halal'));
  fireEvent.click(screen.getByLabelText('Vegan'));
  fireEvent.click(screen.getByText('Generate Meal'));

  expect(await screen.findByText(/Nothing on the menu matches/)).toBeInTheDocument();
  expect(generateContent).not.toHaveBeenCalled();
});
