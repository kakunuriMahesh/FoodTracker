import React from 'react';
import { View, Text } from 'react-native';
import { DailyIntake } from '../../types/intake';

interface IntakeSummaryProps {
  totals: Pick<DailyIntake, 'totalCalories' | 'totalProtein' | 'totalCarbs' | 'totalFat'>;
}

const IntakeSummary: React.FC<IntakeSummaryProps> = ({ totals }) => {
  return (
    <View style={{ marginTop: 10 }}>
      <Text>Total: {totals.totalCalories} cal • {totals.totalProtein}g Protein • {totals.totalCarbs}g Carbs • {totals.totalFat}g Fat</Text>
    </View>
  );
};

export default IntakeSummary;