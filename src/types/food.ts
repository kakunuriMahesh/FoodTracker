export interface FoodItem {
  name: string;
  quantity: number;
  unit: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  vitamins?: string;
  time?: string; // Time when food was added (HH:MM format)
  // Detection metadata
  detected?: boolean; // Whether this item was detected by YOLO
  confidence?: number; // Detection confidence score (0-1)
}

// Detected food item from YOLO (before nutrition calculation)
export interface DetectedFoodItem {
  name: string;
  quantity: number;
  unit: string;
  confidence: number; // Detection confidence score (0-1)
}