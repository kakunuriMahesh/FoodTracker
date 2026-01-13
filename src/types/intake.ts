import { FoodItem } from './food';

export interface DailyIntake {
  date: string; // YYYY-MM-DD
  foods: FoodItem[];
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  imageUri?: string | string[]; // Optional image URI(s) for the day's intake
}