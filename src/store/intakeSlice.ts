import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { FoodItem } from '../types/food';
import { DailyIntake } from '../types/intake';

interface IntakeState {
  currentIntake: DailyIntake | null;
}

const initialState: IntakeState = {
  currentIntake: null,
};

export const intakeSlice = createSlice({
  name: 'intake',
  initialState,
  reducers: {
    setCurrentIntake: (state, action: PayloadAction<DailyIntake | null>) => {
      state.currentIntake = action.payload;
    },
    addFood: (state, action: PayloadAction<FoodItem>) => {
      if (state.currentIntake) {
        state.currentIntake.foods.push(action.payload);
      }
    },
  },
});

export const { setCurrentIntake, addFood } = intakeSlice.actions;
export default intakeSlice.reducer;