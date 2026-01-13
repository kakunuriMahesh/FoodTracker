import AsyncStorage from '@react-native-async-storage/async-storage';
import { DailyIntake } from '../types/intake';

const STORAGE_KEY = 'dailyIntakes';

export const saveIntake = async (intake: DailyIntake): Promise<void> => {
  const existing = await getAllIntakes();
  const updated = existing.filter(i => i.date !== intake.date).concat(intake);
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
};

export const getIntakeForDate = async (date: string): Promise<DailyIntake | null> => {
  const all = await getAllIntakes();
  return all.find(i => i.date === date) || null;
};

export const getAllIntakes = async (): Promise<DailyIntake[]> => {
  const data = await AsyncStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};