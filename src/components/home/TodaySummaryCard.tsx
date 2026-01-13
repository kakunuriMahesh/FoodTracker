import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { DailyIntake } from '../../types/intake';

interface TodaySummaryCardProps {
  intake: DailyIntake | null;
  dailyTarget: number;
  date: string;
  dayName: string;
}

const TodaySummaryCard: React.FC<TodaySummaryCardProps> = ({
  intake,
  dailyTarget,
  date,
  dayName,
}) => {
  const totalCalories = intake?.totalCalories || 0;
  const totalProtein = intake?.totalProtein || 0;
  const totalCarbs = intake?.totalCarbs || 0;
  const totalFat = intake?.totalFat || 0;

  const caloriesPercentage = dailyTarget > 0 ? (totalCalories / dailyTarget) * 100 : 0;
  const progressColor = caloriesPercentage >= 100 ? '#f44336' : caloriesPercentage >= 80 ? '#ff9800' : '#4caf50';

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={styles.dateText}>{date}</Text>
          <Text style={styles.dayText}>{dayName}</Text>
        </View>
        <View style={styles.caloriesBadge}>
          <Text style={styles.caloriesText}>
            {totalCalories}/{dailyTarget} cal
          </Text>
        </View>
      </View>

      <View style={styles.progressBarContainer}>
        <View style={[styles.progressBar, { width: `${Math.min(caloriesPercentage, 100)}%`, backgroundColor: progressColor }]} />
      </View>

      <View style={styles.macrosContainer}>
        <View style={styles.macroItem}>
          <Text style={styles.macroLabel}>Protein</Text>
          <Text style={styles.macroValue}>{totalProtein.toFixed(1)}g</Text>
        </View>
        <View style={styles.macroItem}>
          <Text style={styles.macroLabel}>Carbs</Text>
          <Text style={styles.macroValue}>{totalCarbs.toFixed(1)}g</Text>
        </View>
        <View style={styles.macroItem}>
          <Text style={styles.macroLabel}>Fat</Text>
          <Text style={styles.macroValue}>{totalFat.toFixed(1)}g</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  dateText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  dayText: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  caloriesBadge: {
    backgroundColor: '#0078ff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  caloriesText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    marginBottom: 20,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 4,
  },
  macrosContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  macroItem: {
    alignItems: 'center',
  },
  macroLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  macroValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
});

export default TodaySummaryCard;

