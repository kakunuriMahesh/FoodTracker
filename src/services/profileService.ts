import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserProfile } from '../types/profile';

const STORAGE_KEY = 'userProfile';

export const saveProfile = async (profile: UserProfile): Promise<void> => {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
};

export const getProfile = async (): Promise<UserProfile | null> => {
  const data = await AsyncStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : null;
};

