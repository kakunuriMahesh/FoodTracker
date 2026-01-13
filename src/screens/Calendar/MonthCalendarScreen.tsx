import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { RootState } from '../../store';
import CalendarHeader from '../../components/calendar/CalendarHeader';
import CalendarGrid from '../../components/calendar/CalendarGrid';
import DayIntakeModal from './DayIntakeModal';
import { setSelectedDate } from '../../store/calendarSlice';
import { getAllIntakes } from '../../services/intakeService';
import { getDayColor } from '../../utils/calculationUtils';

const MonthCalendarScreen = () => {
  const dispatch = useDispatch();
  const selectedDate = useSelector(
    (state: RootState) => state.calendar.selectedDate,
  );
  const [showModal, setShowModal] = useState(false);
  const [markedDates, setMarkedDates] = useState<{
    [date: string]: {
      customStyles?: { container?: { backgroundColor: string } };
    };
  }>({});

  const loadColors = useCallback(async () => {
    const intakes = await getAllIntakes();
    const marks: {
      [date: string]: {
        customStyles: { container: { backgroundColor: string } };
      };
    } = {};

    intakes.forEach(intake => {
      marks[intake.date] = {
        customStyles: {
          container: {
            backgroundColor: getDayColor(intake.totalCalories),
          },
        },
      };
    });

    setMarkedDates(marks);
  }, []);

  useEffect(() => {
    loadColors();
  }, [loadColors]);

  // Refresh when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadColors();
    }, [loadColors])
  );

  const handleDayPress = (date: string) => {
    dispatch(setSelectedDate(date));
    setShowModal(true);
  };

  const handleModalClose = () => {
    setShowModal(false);
  };

  const handleDataSaved = async () => {
    // Refresh colors when data is saved
    await loadColors();
    // Small delay to ensure data is saved
    setTimeout(() => {
      loadColors();
    }, 100);
  };

  return (
    <View style={styles.container}>
      <CalendarHeader />
      <CalendarGrid onDayPress={handleDayPress} markedDates={markedDates} />
      <DayIntakeModal
        isVisible={showModal}
        onClose={handleModalClose}
        selectedDate={selectedDate}
        onDataSaved={handleDataSaved}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
});

export default MonthCalendarScreen;
