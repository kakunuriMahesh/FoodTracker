export interface AnalyticsData {
  date: string;
  calories: number;
  protein?: number;
  carbs?: number;
  fat?: number;
}

export interface NutrientSummary {
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  vitamins?: string[];
}