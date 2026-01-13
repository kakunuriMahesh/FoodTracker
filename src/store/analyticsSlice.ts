import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AnalyticsData } from '../types/analytics';

interface AnalyticsState {
  data: AnalyticsData[];
}

const initialState: AnalyticsState = {
  data: [],
};

export const analyticsSlice = createSlice({
  name: 'analytics',
  initialState,
  reducers: {
    setAnalyticsData: (state, action: PayloadAction<AnalyticsData[]>) => {
      state.data = action.payload;
    },
  },
});

export const { setAnalyticsData } = analyticsSlice.actions;
export default analyticsSlice.reducer;