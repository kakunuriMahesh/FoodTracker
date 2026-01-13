import { getAllIntakes, getIntakeForDate } from './intakeService';
import { AnalyticsData, NutrientSummary } from '../types/analytics';

export type AnalyticsPeriod = 'day' | 'week' | 'month' | 'year' | 'all';

export const getDailyAnalytics = async (date: string): Promise<AnalyticsData> => {
  const intake = await getIntakeForDate(date);
  return { 
    date, 
    calories: intake?.totalCalories || 0,
    protein: intake?.totalProtein || 0,
    carbs: intake?.totalCarbs || 0,
    fat: intake?.totalFat || 0,
  };
};

export const getWeeklyAnalytics = async (startDate: string): Promise<AnalyticsData[]> => {
  const all = await getAllIntakes();
  const start = new Date(startDate + 'T00:00:00');
  const end = new Date(start);
  end.setDate(end.getDate() + 7);
  
  return all
    .filter(i => {
      const itemDate = new Date(i.date + 'T00:00:00');
      return itemDate >= start && itemDate < end;
    })
    .map(i => ({ 
      date: i.date, 
      calories: i.totalCalories,
      protein: i.totalProtein,
      carbs: i.totalCarbs,
      fat: i.totalFat,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
};

export const getMonthlyAnalytics = async (year: number, month: number): Promise<AnalyticsData[]> => {
  const all = await getAllIntakes();
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 1);
  
  return all
    .filter(i => {
      const itemDate = new Date(i.date + 'T00:00:00');
      return itemDate >= start && itemDate < end;
    })
    .map(i => ({ 
      date: i.date, 
      calories: i.totalCalories,
      protein: i.totalProtein,
      carbs: i.totalCarbs,
      fat: i.totalFat,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
};

export const getYearlyAnalytics = async (year: number): Promise<AnalyticsData[]> => {
  const all = await getAllIntakes();
  const start = new Date(year, 0, 1);
  const end = new Date(year + 1, 0, 1);
  
  return all
    .filter(i => {
      const itemDate = new Date(i.date + 'T00:00:00');
      return itemDate >= start && itemDate < end;
    })
    .map(i => ({ 
      date: i.date, 
      calories: i.totalCalories,
      protein: i.totalProtein,
      carbs: i.totalCarbs,
      fat: i.totalFat,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
};

export const getAllAnalytics = async (): Promise<AnalyticsData[]> => {
  const all = await getAllIntakes();
  return all
    .map(i => ({ 
      date: i.date, 
      calories: i.totalCalories,
      protein: i.totalProtein,
      carbs: i.totalCarbs,
      fat: i.totalFat,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
};

export const getAnalyticsByPeriod = async (period: AnalyticsPeriod): Promise<AnalyticsData[]> => {
  const now = new Date();
  
  switch (period) {
    case 'day':
      const today = now.toISOString().split('T')[0];
      const dailyData = await getDailyAnalytics(today);
      return dailyData.calories > 0 ? [dailyData] : [];
    
    case 'week':
      const weekStart = new Date(now);
      weekStart.setDate(weekStart.getDate() - weekStart.getDay()); // Start of week (Sunday)
      return await getWeeklyAnalytics(weekStart.toISOString().split('T')[0]);
    
    case 'month':
      return await getMonthlyAnalytics(now.getFullYear(), now.getMonth() + 1);
    
    case 'year':
      return await getYearlyAnalytics(now.getFullYear());
    
    case 'all':
      return await getAllAnalytics();
    
    default:
      return await getAllAnalytics();
  }
};

export const getNutrientSummary = async (period: AnalyticsPeriod): Promise<NutrientSummary> => {
  const data = await getAnalyticsByPeriod(period);
  const allIntakes = await getAllIntakes();
  
  // Get dates in the period
  const now = new Date();
  let relevantIntakes = allIntakes;
  
  switch (period) {
    case 'day': {
      const today = now.toISOString().split('T')[0];
      relevantIntakes = allIntakes.filter(i => i.date === today);
      break;
    }
    case 'week': {
      const weekStart = new Date(now);
      weekStart.setDate(weekStart.getDate() - weekStart.getDay());
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 7);
      relevantIntakes = allIntakes.filter(i => {
        const itemDate = new Date(i.date + 'T00:00:00');
        return itemDate >= weekStart && itemDate < weekEnd;
      });
      break;
    }
    case 'month': {
      const start = new Date(now.getFullYear(), now.getMonth(), 1);
      const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
      relevantIntakes = allIntakes.filter(i => {
        const itemDate = new Date(i.date + 'T00:00:00');
        return itemDate >= start && itemDate < end;
      });
      break;
    }
    case 'year': {
      const start = new Date(now.getFullYear(), 0, 1);
      const end = new Date(now.getFullYear() + 1, 0, 1);
      relevantIntakes = allIntakes.filter(i => {
        const itemDate = new Date(i.date + 'T00:00:00');
        return itemDate >= start && itemDate < end;
      });
      break;
    }
    case 'all':
    default:
      relevantIntakes = allIntakes;
  }
  
  // Aggregate nutrients
  const summary = relevantIntakes.reduce((acc, intake) => {
    acc.totalCalories += intake.totalCalories;
    acc.totalProtein += intake.totalProtein;
    acc.totalCarbs += intake.totalCarbs;
    acc.totalFat += intake.totalFat;
    
    // Collect vitamins from foods
    intake.foods.forEach(food => {
      if (food.vitamins) {
        const vitamins = food.vitamins.split(',').map(v => v.trim());
        vitamins.forEach(vit => {
          if (vit && !acc.vitamins?.includes(vit)) {
            if (!acc.vitamins) acc.vitamins = [];
            acc.vitamins.push(vit);
          }
        });
      }
    });
    
    return acc;
  }, {
    totalCalories: 0,
    totalProtein: 0,
    totalCarbs: 0,
    totalFat: 0,
    vitamins: [] as string[],
  });
  
  return summary;
};
