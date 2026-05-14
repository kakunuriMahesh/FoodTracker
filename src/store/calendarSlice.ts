import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { getFormattedDate } from '../utils/dateUtils';

interface CalendarState {
  selectedDate: string;
  currentMonth: string;
}

const initialState: CalendarState = {
  selectedDate: getFormattedDate(new Date()),
  // currentMonth: new Date(),
  currentMonth: new Date().toISOString(),
};

export const calendarSlice = createSlice({
  name: 'calendar',
  initialState,
  reducers: {
    setSelectedDate: (state, action: PayloadAction<string>) => {
      state.selectedDate = action.payload;
    },
    setCurrentMonth: (state, action: PayloadAction<Date>) => {
      state.currentMonth = action.payload;
    },
  },
});

export const { setSelectedDate, setCurrentMonth } = calendarSlice.actions;
export default calendarSlice.reducer;