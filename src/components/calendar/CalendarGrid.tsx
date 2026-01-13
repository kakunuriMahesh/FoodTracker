import React from 'react';
import { View } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';

// interface CalendarGridProps {
//   onDayPress: (date: string) => void;
// }
interface CalendarGridProps {
  onDayPress: (date: string) => void;
  markedDates: { [date: string]: any };
}

// const CalendarGrid: React.FC<CalendarGridProps> = ({ onDayPress }) => {
const CalendarGrid: React.FC<CalendarGridProps> = ({
  onDayPress,
  markedDates,
}) => {
  const currentMonth = useSelector(
    (state: RootState) => state.calendar.currentMonth,
  );
  //   const markedDates = useSelector((state: RootState) => {
  //     // We'll move markedDates to Redux later, but for now pass from parent
  //     return {}; // Temporary
  //   });

  // Disable future dates - only allow up to today
  const today = new Date().toISOString().split('T')[0];
  
  // We'll pass markedDates from MonthCalendarScreen later
  return (
    <View>
      <Calendar
        current={currentMonth.toISOString().split('T')[0]}
        onDayPress={day => {
          // Only allow selecting dates up to today
          if (day.dateString <= today) {
            onDayPress(day.dateString);
          }
        }}
        markedDates={markedDates}
        markingType={'custom'}
        maxDate={today}
        theme={{
          todayTextColor: '#00adf5',
          selectedDayBackgroundColor: '#00adf5',
          textDisabledColor: '#d3d3d3',
          disabledColor: '#f5f5f5',
        }}
      />
    </View>
  );
};

export default CalendarGrid;
