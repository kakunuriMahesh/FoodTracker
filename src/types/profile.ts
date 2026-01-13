export interface UserProfile {
  name: string;
  height: number; // in cm
  weight: number; // in kg
  dailyCalories?: number; // optional daily calorie target
  gender: 'male' | 'female' | 'other';
  age: number;
}

