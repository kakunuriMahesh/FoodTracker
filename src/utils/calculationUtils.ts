import { FoodItem } from '../types/food';
import { DailyIntake } from '../types/intake';

export const calculateTotals = (foods: FoodItem[]): Pick<DailyIntake, 'totalCalories' | 'totalProtein' | 'totalCarbs' | 'totalFat'> => {
  return foods.reduce((acc, food) => ({
    totalCalories: acc.totalCalories + food.calories,
    totalProtein: acc.totalProtein + food.protein,
    totalCarbs: acc.totalCarbs + food.carbs,
    totalFat: acc.totalFat + food.fat,
  }), { totalCalories: 0, totalProtein: 0, totalCarbs: 0, totalFat: 0 });
};

export const getDayColor = (calories: number): string => {
  if (calories === 0) return '#e0e0e0'; // Light gray for no data
  if (calories < 1500) return '#4caf50'; // Green for low calories
  if (calories < 2000) return '#8bc34a'; // Light green
  if (calories < 2500) return '#ff9800'; // Orange
  return '#f44336'; // Red for high calories
};