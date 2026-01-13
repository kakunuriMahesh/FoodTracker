import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useFocusEffect } from '@react-navigation/native';
import { RootState } from '../../store';
import { setCurrentMonth } from '../../store/calendarSlice';
import { getMonthName } from '../../utils/dateUtils';
import { getProfile } from '../../services/profileService';
import { getIntakeForDate } from '../../services/intakeService';

const CalendarHeader = () => {
  const dispatch = useDispatch();
  const currentMonth = useSelector((state: RootState) => state.calendar.currentMonth);
  const [dailyCaloriesTarget, setDailyCaloriesTarget] = useState<number | null>(null);
  const [currentCalories, setCurrentCalories] = useState<number>(0);

  const loadCaloriesData = React.useCallback(async () => {
    const profile = await getProfile();
    if (profile?.dailyCalories) {
      setDailyCaloriesTarget(profile.dailyCalories);
    } else {
      // Default or calculated value if not set
      setDailyCaloriesTarget(2000);
    }

    // Get today's intake
    const today = new Date().toISOString().split('T')[0];
    const todayIntake = await getIntakeForDate(today);
    setCurrentCalories(todayIntake?.totalCalories || 0);
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      loadCaloriesData();
      // Refresh calories periodically while screen is focused
      const interval = setInterval(loadCaloriesData, 5000); // Refresh every 5 seconds
      return () => clearInterval(interval);
    }, [loadCaloriesData])
  );

  const prevMonth = () => {
    const newMonth = new Date(currentMonth);
    newMonth.setMonth(newMonth.getMonth() - 1);
    dispatch(setCurrentMonth(newMonth));
  };

  const nextMonth = () => {
    const newMonth = new Date(currentMonth);
    newMonth.setMonth(newMonth.getMonth() + 1);
    dispatch(setCurrentMonth(newMonth));
  };

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <TouchableOpacity onPress={prevMonth} style={styles.navButton}>
          <Text style={styles.navButtonText}>{'<'}</Text>
        </TouchableOpacity>
        <Text style={styles.monthText}>{getMonthName(currentMonth)} {currentMonth.getFullYear()}</Text>
        <TouchableOpacity onPress={nextMonth} style={styles.navButton}>
          <Text style={styles.navButtonText}>{'>'}</Text>
        </TouchableOpacity>
      </View>
      {dailyCaloriesTarget !== null && (
        <View style={styles.caloriesRow}>
          <Text style={styles.caloriesText}>
            {currentCalories}/{dailyCaloriesTarget} cal
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  navButton: {
    padding: 8,
    minWidth: 40,
    alignItems: 'center',
  },
  navButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0078ff',
  },
  monthText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  caloriesRow: {
    alignItems: 'center',
    marginTop: 5,
  },
  caloriesText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0078ff',
  },
});

export default CalendarHeader;
