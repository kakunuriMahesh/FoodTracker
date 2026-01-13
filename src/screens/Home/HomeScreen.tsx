import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { getIntakeForDate } from '../../services/intakeService';
import { getProfile } from '../../services/profileService';
import { DailyIntake } from '../../types/intake';
import { formatDateDisplay, getDayName } from '../../utils/dateUtils';
import DayIntakeModal from '../Calendar/DayIntakeModal';
import { setSelectedDate } from '../../store/calendarSlice';
import { useDispatch } from 'react-redux';
import FoodTimeline from '../../components/home/FoodTimeline';
import TodaySummaryCard from '../../components/home/TodaySummaryCard';

const HomeScreen = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const [todayIntake, setTodayIntake] = useState<DailyIntake | null>(null);
  const [dailyCaloriesTarget, setDailyCaloriesTarget] = useState<number>(2000);
  const [showModal, setShowModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadTodayData = useCallback(async () => {
    const today = new Date().toISOString().split('T')[0];
    const intake = await getIntakeForDate(today);
    setTodayIntake(intake);

    const profile = await getProfile();
    if (profile?.dailyCalories) {
      setDailyCaloriesTarget(profile.dailyCalories);
    } else {
      setDailyCaloriesTarget(2000);
    }
  }, []);

  useEffect(() => {
    loadTodayData();
  }, [loadTodayData]);

  useFocusEffect(
    useCallback(() => {
      loadTodayData();
    }, [loadTodayData])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadTodayData();
    setRefreshing(false);
  }, [loadTodayData]);

  const handleAddFood = () => {
    const today = new Date().toISOString().split('T')[0];
    dispatch(setSelectedDate(today));
    setShowModal(true);
  };

  const handleDataSaved = async () => {
    await loadTodayData();
    setShowModal(false);
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  const today = new Date().toISOString().split('T')[0];
  const formattedDate = formatDateDisplay(today);
  const dayName = getDayName(today);

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <TodaySummaryCard
          intake={todayIntake}
          dailyTarget={dailyCaloriesTarget}
          date={formattedDate}
          dayName={dayName}
        />

        <FoodTimeline foods={todayIntake?.foods || []} />
      </ScrollView>

      {/* Bottom Navigation Buttons */}
      <View style={styles.bottomNav}>
        <TouchableOpacity
          style={styles.bottomNavButton}
          onPress={() => navigation.navigate('Analytics' as never)}
        >
          <Text style={styles.bottomNavIcon}>📊</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.fab} onPress={handleAddFood}>
          <Text style={styles.fabIcon}>+</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.bottomNavButton}
          onPress={() => navigation.navigate('Calendar' as never)}
        >
          <Text style={styles.bottomNavIcon}>📅</Text>
        </TouchableOpacity>
      </View>

      <DayIntakeModal
        isVisible={showModal}
        onClose={handleCloseModal}
        selectedDate={today}
        onDataSaved={handleDataSaved}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 15,
    paddingBottom: 100, // Space for bottom nav
  },
  bottomNav: {
    position: 'absolute',
    bottom: 30,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  bottomNavButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  bottomNavIcon: {
    fontSize: 24,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#0078ff',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  fabIcon: {
    fontSize: 32,
    color: '#ffffff',
    fontWeight: '300',
    lineHeight: 32,
  },
});

export default HomeScreen;

