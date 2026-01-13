import { configureStore } from '@reduxjs/toolkit';
import calendarReducer from './calendarSlice';
import intakeReducer from './intakeSlice';
import analyticsReducer from './analyticsSlice';

export const store = configureStore({
  reducer: {
    calendar: calendarReducer,
    intake: intakeReducer,
    analytics: analyticsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;