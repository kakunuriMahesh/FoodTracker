// import axios from 'axios';
// import { FoodItem } from '../types/food';

// // USDA FoodData Central API
// // Note: USDA API is free but requires an API key
// // Get your API key from: https://fdc.nal.usda.gov/api-guide.html
// const USDA_API_KEY = process.env.EXPO_PUBLIC_USDA_API_KEY || '';
// const USDA_API_URL = 'https://api.nal.usda.gov/fdc/v1';

// interface USDASearchResult {
//   foods: USDAFood[];
// }

// interface USDAFood {
//   fdcId: number;
//   description: string;
//   foodNutrients: USDAFoodNutrient[];
// }

// interface USDAFoodNutrient {
//   nutrientId: number;
//   nutrientName: string;
//   value: number;
//   unitName: string;
// }

// // Nutrient IDs from USDA API
// const NUTRIENT_IDS = {
//   CALORIES: 1008, // Energy (kcal)
//   PROTEIN: 1003, // Protein
//   CARBS: 1005, // Carbohydrate, by difference
//   FAT: 1004, // Total lipid (fat)
// };

// /**
//  * Converts quantity from various units to grams for USDA API
//  */
// const convertToGrams = (quantity: number, unit: string): number => {
//   const unitLower = unit.toLowerCase();
  
//   // Common conversions (approximate)
//   const conversions: { [key: string]: number } = {
//     'grm': 1,
//     'gram': 1,
//     'grams': 1,
//     'g': 1,
//     'kg': 1000,
//     'kilogram': 1000,
//     'ml': 1, // Assuming 1ml ≈ 1g for most foods
//     'milliliter': 1,
//     'l': 1000,
//     'liter': 1000,
//     'cup': 240, // Approximate for most foods
//     'tbsp': 15,
//     'tablespoon': 15,
//     'tsp': 5,
//     'teaspoon': 5,
//     'oz': 28.35,
//     'ounce': 28.35,
//     'lb': 453.6,
//     'pound': 453.6,
//   };

//   // For "No.of" (number of items), we'll use average weights
//   if (unitLower.includes('no.of') || unitLower.includes('number')) {
//     // This is a simplified approach - in production, you'd have a database of average weights
//     return quantity * 100; // Default to 100g per item
//   }

//   const multiplier = conversions[unitLower] || 1;
//   return quantity * multiplier;
// };

// /**
//  * Gets nutrition data from USDA API
//  */
// export const getNutrition = async (
//   name: string,
//   quantity: number,
//   unit: string,
//   detected?: boolean,
//   confidence?: number
// ): Promise<FoodItem> => {
//   try {
//     // Convert quantity to grams for USDA API
//     const quantityInGrams = convertToGrams(quantity, unit);
//     console.log(`Getting nutrition for ${quantity} ${unit} of ${name} (${quantityInGrams}g)`);

//     // Search for food in USDA database
//     const searchResponse = await axios.get<USDASearchResult>(
//       `${USDA_API_URL}/foods/search`,
//       {
//         params: {
//           api_key: USDA_API_KEY,
//           query: "banana", //name,
//           pageSize: 1,
//           // dataType: ['Foundation', 'SR Legacy'], // Use standard reference data
//           dataType: "Foundation,SR Legacy", // ✅ FIXED
//         },
//         timeout: 10000,
//       }
//     );

//     console.log('USDA Search Response:', searchResponse.data);

//     if (!searchResponse.data.foods || searchResponse.data.foods.length === 0) {
//       // If not found, return with zero values (user can edit manually)
//       return {
//         name,
//         quantity,
//         unit,
//         calories: 0,
//         protein: 0,
//         carbs: 0,
//         fat: 0,
//         detected,
//         confidence,
//       };
//     }
//     console.log('USDA Search Result:', searchResponse.data.foods[0].description);

//     const food = searchResponse.data.foods[0];
//     console.log(`(FDC ID: ${food.fdcId})`);
//     // Get detailed nutrition data
//     const detailResponse = await axios.get<USDAFood>(
//       `${USDA_API_URL}/food/${food.fdcId}`,
//       {
//         params: {
//           api_key: USDA_API_KEY,
//           nutrients: [
//             NUTRIENT_IDS.CALORIES,
//             NUTRIENT_IDS.PROTEIN,
//             NUTRIENT_IDS.CARBS,
//             NUTRIENT_IDS.FAT,
//           ].join(","),
//         },
//         timeout: 10000,
//       }
//     );
//     console.log('USDA Food Detail Response:', detailResponse.data);

//     // Extract nutrients (values are per 100g in USDA)
//     const nutrients = detailResponse.data.foodNutrients || [];
//     const caloriesPer100g = nutrients.find((n) => n.nutrientId === NUTRIENT_IDS.CALORIES)?.value || 0;
//     const proteinPer100g = nutrients.find((n) => n.nutrientId === NUTRIENT_IDS.PROTEIN)?.value || 10;
//     const carbsPer100g = nutrients.find((n) => n.nutrientId === NUTRIENT_IDS.CARBS)?.value || 0;
//     const fatPer100g = nutrients.find((n) => n.nutrientId === NUTRIENT_IDS.FAT)?.value || 0;
//     console.log(`Nutrients per 100g - Calories: ${caloriesPer100g}, Protein: ${proteinPer100g}, Carbs: ${carbsPer100g}, Fat: ${fatPer100g}`);
//     console.log('USDA Food Found:', detailResponse.data.description);
//     // Calculate nutrition for the actual quantity
//     const multiplier = quantityInGrams / 100;

//     return {
//       name: detailResponse.data.description || name,
//       quantity,
//       unit,
//       calories: Math.round(caloriesPer100g * multiplier),
//       protein: Math.round(proteinPer100g * multiplier * 10) / 10,
//       carbs: Math.round(carbsPer100g * multiplier * 10) / 10,
//       fat: Math.round(fatPer100g * multiplier * 10) / 10,
//       detected,
//       confidence,
//     };
//   } catch (error) {
//     console.error('USDA API Error:', error);
    
//     // Fallback to mock data if API fails or no API key
//     if (!USDA_API_KEY || axios.isAxiosError(error)) {
//       return getMockNutrition(name, quantity, unit, detected, confidence);
//     }
    
//     throw error;
//   }
// };

// /**
//  * Mock nutrition data for development/testing
//  * Remove or update when USDA API is configured
//  */
// const getMockNutrition = (
//   name: string,
//   quantity: number,
//   unit: string,
//   detected?: boolean,
//   confidence?: number
// ): FoodItem => {
//   const nameLower = name.toLowerCase();
//   const quantityInGrams = convertToGrams(quantity, unit);
//   const multiplier = quantityInGrams / 100;

//   // Mock nutrition data per 100g
//   const mockData: { [key: string]: { calories: number; protein: number; carbs: number; fat: number } } = {
//     banana: { calories: 89, protein: 1.1, carbs: 23, fat: 0.3 },
//     apple: { calories: 52, protein: 0.3, carbs: 14, fat: 0.2 },
//     cashew: { calories: 553, protein: 18, carbs: 30, fat: 44 },
//     orange: { calories: 47, protein: 0.9, carbs: 12, fat: 0.1 },
//     'dhal rice': { calories: 120, protein: 5, carbs: 20, fat: 3 },
//   };

//   const foodData = mockData[nameLower] || { calories: 0, protein: 0, carbs: 0, fat: 0 };

//   return {
//     name,
//     quantity,
//     unit,
//     calories: Math.round(foodData.calories * multiplier),
//     protein: Math.round(foodData.protein * multiplier * 10) / 10,
//     carbs: Math.round(foodData.carbs * multiplier * 10) / 10,
//     fat: Math.round(foodData.fat * multiplier * 10) / 10,
//     detected,
//     confidence,
//   };
// };

// /**
//  * Batch get nutrition for multiple food items
//  */
// export const getNutritionBatch = async (
//   items: Array<{ name: string; quantity: number; unit: string; detected?: boolean; confidence?: number }>
// ): Promise<FoodItem[]> => {
//   const promises = items.map((item) =>
//     getNutrition(item.name, item.quantity, item.unit, item.detected, item.confidence)
//   );
//   return Promise.all(promises);
// };


// TODO: updated the errors of USDA API and added more console logs for debugging 

import axios from "axios";
import { FoodItem } from "../types/food";

/**
 * USDA FoodData Central API
 */
const USDA_API_KEY = process.env.EXPO_PUBLIC_USDA_API_KEY || "";
const USDA_API_URL = "https://api.nal.usda.gov/fdc/v1";

/**
 * Interfaces
 */
interface USDASearchResult {
  foods: USDAFood[];
}

interface USDAFood {
  fdcId: number;
  description: string;
  foodNutrients: USDAFoodNutrient[];
}

interface USDAFoodNutrient {
  nutrientId: number;
  nutrientName: string;
  value: number;
  unitName: string;
}

/**
 * Nutrient IDs (USDA standard)
 */
const NUTRIENT_IDS = {
  CALORIES: 1008, // Energy (kcal)
  PROTEIN: 1003, // Protein
  CARBS: 1005, // Carbohydrate
  FAT: 1004, // Total lipid (fat)
};

/**
 * Convert quantity to grams
 */
const convertToGrams = (quantity: number, unit: string): number => {
  const unitLower = unit.toLowerCase();

  const conversions: Record<string, number> = {
    g: 1,
    gram: 1,
    grams: 1,
    kg: 1000,
    ml: 1,
    l: 1000,
    cup: 240,
    tbsp: 15,
    tablespoon: 15,
    tsp: 5,
    teaspoon: 5,
    oz: 28.35,
    ounce: 28.35,
    lb: 453.6,
    pound: 453.6,
  };

  if (unitLower.includes("no.of") || unitLower.includes("number")) {
    return quantity * 100; // default assumption
  }

  return quantity * (conversions[unitLower] || 1);
};

/**
 * Extract macro nutrients from foodNutrients
 */
const extractMacros = (foodNutrients: USDAFoodNutrient[]) => {
  const get = (id: number) =>
    foodNutrients.find((n) => n.nutrientId === id)?.value ?? 0;

  return {
    caloriesPer100g: get(NUTRIENT_IDS.CALORIES),
    proteinPer100g: get(NUTRIENT_IDS.PROTEIN),
    carbsPer100g: get(NUTRIENT_IDS.CARBS),
    fatPer100g: get(NUTRIENT_IDS.FAT),
  };
};

/**
 * Main Nutrition Function
 */
export const getNutrition = async (
  name: string,
  quantity: number,
  unit: string,
  detected?: boolean,
  confidence?: number
): Promise<FoodItem> => {
  try {
    const quantityInGrams = convertToGrams(quantity, unit);

    const searchResponse = await axios.get<USDASearchResult>(
      `${USDA_API_URL}/foods/search`,
      {
        params: {
          api_key: USDA_API_KEY,
          query: name,
          pageSize: 1,
          dataType: "Foundation,SR Legacy",
        },
        timeout: 10000,
      }
    );

    if (!searchResponse.data.foods?.length) {
      return getMockNutrition(name, quantity, unit, detected, confidence);
    }

    const food = searchResponse.data.foods[0];
    const nutrients = food.foodNutrients || [];
    console.log("USDA Food Found:", nutrients);
    const {
      caloriesPer100g,
      proteinPer100g,
      carbsPer100g,
      fatPer100g,
    } = extractMacros(nutrients);
    console.log(`Nutrients per 100g - Calories: ${caloriesPer100g}, Protein: ${proteinPer100g}, Carbs: ${carbsPer100g}, Fat: ${fatPer100g}`);

    const multiplier = quantityInGrams / 100;

    return {
      name: food.description || name,
      quantity,
      unit,
      calories: Math.round(caloriesPer100g * multiplier),
      protein: Math.round(proteinPer100g * multiplier * 10) / 10,
      carbs: Math.round(carbsPer100g * multiplier * 10) / 10,
      fat: Math.round(fatPer100g * multiplier * 10) / 10,
      detected,
      confidence,
    };
  } catch (error) {
    console.error("USDA API Error:", error);
    return getMockNutrition(name, quantity, unit, detected, confidence);
  }
};

/**
 * Mock nutrition fallback
 */
const getMockNutrition = (
  name: string,
  quantity: number,
  unit: string,
  detected?: boolean,
  confidence?: number
): FoodItem => {
  const quantityInGrams = convertToGrams(quantity, unit);
  const multiplier = quantityInGrams / 100;

  const mockData: Record<
    string,
    { calories: number; protein: number; carbs: number; fat: number }
  > = {
    banana: { calories: 89, protein: 1.1, carbs: 23, fat: 0.3 },
    apple: { calories: 52, protein: 0.3, carbs: 14, fat: 0.2 },
    cashew: { calories: 553, protein: 18, carbs: 30, fat: 44 },
    orange: { calories: 47, protein: 0.9, carbs: 12, fat: 0.1 },
    "dhal rice": { calories: 120, protein: 5, carbs: 20, fat: 3 },
  };

  const food = mockData[name.toLowerCase()] || {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
  };

  return {
    name,
    quantity,
    unit,
    calories: Math.round(food.calories * multiplier),
    protein: Math.round(food.protein * multiplier * 10) / 10,
    carbs: Math.round(food.carbs * multiplier * 10) / 10,
    fat: Math.round(food.fat * multiplier * 10) / 10,
    detected,
    confidence,
  };
};

/**
 * Batch API
 */
export const getNutritionBatch = async (
  items: Array<{
    name: string;
    quantity: number;
    unit: string;
    detected?: boolean;
    confidence?: number;
  }>
): Promise<FoodItem[]> => {
  return Promise.all(
    items.map((item) =>
      getNutrition(
        item.name,
        item.quantity,
        item.unit,
        item.detected,
        item.confidence
      )
    )
  );
};


// // TODO: Add more nutrient IDs and check for better error handling

// import axios from "axios";
// import { FoodItem } from "../types/food";

// /**
//  * USDA FoodData Central API
//  */
// const USDA_API_KEY = process.env.EXPO_PUBLIC_USDA_API_KEY || "";
// const USDA_API_URL = "https://api.nal.usda.gov/fdc/v1";

// /**
//  * Interfaces
//  */
// interface USDASearchResult {
//   foods: USDAFood[];
// }

// interface USDAFood {
//   fdcId: number;
//   description: string;
//   foodNutrients: USDAFoodNutrient[];
// }

// interface USDAFoodNutrient {
//   nutrientId: number;
//   nutrientName: string;
//   value: number;
//   unitName: string;
// }

// /**
//  * USDA Nutrient IDs
//  */
// const NUTRIENT_IDS = {
//   CALORIES: 1008, // Energy (kcal)
//   PROTEIN: 1003, // Protein
//   CARBS: 1005, // Carbohydrate
//   FAT: 1004, // Total fat
//   FIBER: 1079, // Dietary fiber
//   SUGAR: 2000, // Total sugars
//   SAT_FAT: 1258, // Saturated fat
//   SODIUM: 1093, // Sodium
// };

// /**
//  * Convert quantity to grams
//  */
// const convertToGrams = (quantity: number, unit: string): number => {
//   const u = unit.toLowerCase().trim();

//   const conversions: Record<string, number> = {
//     g: 1,
//     gram: 1,
//     grams: 1,
//     kg: 1000,
//     ml: 1,
//     l: 1000,
//     cup: 240,
//     tbsp: 15,
//     tablespoon: 15,
//     tsp: 5,
//     teaspoon: 5,
//     oz: 28.35,
//     ounce: 28.35,
//     lb: 453.6,
//     pound: 453.6,
//   };

//   if (u.includes("no") || u.includes("piece")) {
//     return quantity * 100; // safe default
//   }

//   return quantity * (conversions[u] ?? 1);
// };

// /**
//  * Extract nutrients (values are per 100g from USDA)
//  */
// const extractNutrients = (foodNutrients: USDAFoodNutrient[]) => {
//   const get = (id: number): number =>
//     foodNutrients.find((n) => n.nutrientId === id)?.value ?? 0;

//   return {
//     calories: get(NUTRIENT_IDS.CALORIES),
//     protein: get(NUTRIENT_IDS.PROTEIN),
//     carbs: get(NUTRIENT_IDS.CARBS),
//     fat: get(NUTRIENT_IDS.FAT),
//     fiber: get(NUTRIENT_IDS.FIBER),
//     sugar: get(NUTRIENT_IDS.SUGAR),
//     saturatedFat: get(NUTRIENT_IDS.SAT_FAT),
//     sodium: get(NUTRIENT_IDS.SODIUM),
//   };
// };

// /**
//  * Main Nutrition Function
//  */
// export const getNutrition = async (
//   name: string,
//   quantity: number,
//   unit: string,
//   detected?: boolean,
//   confidence?: number
// ): Promise<FoodItem> => {
//   try {
//     const quantityInGrams = convertToGrams(quantity, unit);
//     const multiplier = quantityInGrams / 100;

//     const response = await axios.get<USDASearchResult>(
//       `${USDA_API_URL}/foods/search`,
//       {
//         params: {
//           api_key: USDA_API_KEY,
//           query: name,
//           pageSize: 1,
//           dataType: "Foundation,SR Legacy",
//         },
//         timeout: 10000,
//       }
//     );

//     if (!response.data.foods?.length) {
//       return getMockNutrition(name, quantity, unit, detected, confidence);
//     }

//     const food = response.data.foods[0];
//     const nutrients = extractNutrients(food.foodNutrients || []);
    

//     return {
//       name: food.description || name,
//       quantity,
//       unit,
//       calories: Math.round(nutrients.calories * multiplier),
//       protein: +(nutrients.protein * multiplier).toFixed(1),
//       carbs: +(nutrients.carbs * multiplier).toFixed(1),
//       fat: +(nutrients.fat * multiplier).toFixed(1),
//       detected,
//       confidence,
//     };
//   } catch (error) {
//     console.error("USDA API Error:", error);
//     return getMockNutrition(name, quantity, unit, detected, confidence);
//   }
// };

// /**
//  * Mock nutrition fallback
//  */
// const getMockNutrition = (
//   name: string,
//   quantity: number,
//   unit: string,
//   detected?: boolean,
//   confidence?: number
// ): FoodItem => {
//   const quantityInGrams = convertToGrams(quantity, unit);
//   const multiplier = quantityInGrams / 100;

//   const mockData: Record<
//     string,
//     { calories: number; protein: number; carbs: number; fat: number }
//   > = {
//     banana: { calories: 89, protein: 1.1, carbs: 23, fat: 0.3 },
//     apple: { calories: 52, protein: 0.3, carbs: 14, fat: 0.2 },
//     cashew: { calories: 553, protein: 18, carbs: 30, fat: 44 },
//     orange: { calories: 47, protein: 0.9, carbs: 12, fat: 0.1 },
//     "dhal rice": { calories: 120, protein: 5, carbs: 20, fat: 3 },
//   };

//   const food = mockData[name.toLowerCase()] ?? {
//     calories: 0,
//     protein: 0,
//     carbs: 0,
//     fat: 0,
//   };

//   return {
//     name,
//     quantity,
//     unit,
//     calories: Math.round(food.calories * multiplier),
//     protein: +(food.protein * multiplier).toFixed(1),
//     carbs: +(food.carbs * multiplier).toFixed(1),
//     fat: +(food.fat * multiplier).toFixed(1),
//     detected,
//     confidence,
//   };
// };

// /**
//  * Batch API
//  */
// export const getNutritionBatch = async (
//   items: Array<{
//     name: string;
//     quantity: number;
//     unit: string;
//     detected?: boolean;
//     confidence?: number;
//   }>
// ): Promise<FoodItem[]> => {
//   return Promise.all(items.map((item) => getNutrition(
//     item.name,
//     item.quantity,
//     item.unit,
//     item.detected,
//     item.confidence
//   )));
// };


