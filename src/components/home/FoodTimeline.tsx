import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { FoodItem } from '../../types/food';

interface FoodTimelineProps {
  foods: FoodItem[];
}

const FoodTimeline: React.FC<FoodTimelineProps> = ({ foods }) => {
  if (foods.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No food items added today</Text>
        <Text style={styles.emptySubtext}>Tap the + button to add food</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Today's Intake</Text>
      {foods.map((food, index) => (
        <View key={index} style={styles.timelineItem}>
          <View style={styles.timelineLeft}>
            <View style={styles.iconContainer}>
              <Text style={styles.icon}>🍽️</Text>
            </View>
            {index < foods.length - 1 && <View style={styles.timelineLine} />}
          </View>
          <View style={styles.timelineContent}>
            <View style={styles.foodCard}>
              <View style={styles.foodHeader}>
                <View style={styles.foodHeaderLeft}>
                  <Text style={styles.foodName}>{food.name}</Text>
                  {food.time && (
                    <Text style={styles.foodTime}>🕐 {food.time}</Text>
                  )}
                </View>
                <Text style={styles.foodCalories}>{food.calories} cal</Text>
              </View>
              <View style={styles.foodDetails}>
                <Text style={styles.foodQuantity}>
                  {food.quantity} {food.unit}
                </Text>
                <View style={styles.macroTags}>
                  <Text style={styles.macroTag}>P: {food.protein}g</Text>
                  <Text style={styles.macroTag}>C: {food.carbs}g</Text>
                  <Text style={styles.macroTag}>F: {food.fat}g</Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 15,
  },
  timelineLeft: {
    width: 40,
    alignItems: 'center',
    marginRight: 15,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#e3f2fd',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  icon: {
    fontSize: 20,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#e0e0e0',
    marginTop: 5,
    marginBottom: -20,
  },
  timelineContent: {
    flex: 1,
  },
  foodCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  foodHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  foodHeaderLeft: {
    flex: 1,
  },
  foodName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  foodTime: {
    fontSize: 12,
    color: '#999',
  },
  foodCalories: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0078ff',
  },
  foodDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  foodQuantity: {
    fontSize: 14,
    color: '#666',
  },
  macroTags: {
    flexDirection: 'row',
    gap: 8,
  },
  macroTag: {
    fontSize: 12,
    color: '#666',
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  emptyContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 40,
    alignItems: 'center',
    marginTop: 20,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
  },
});

export default FoodTimeline;

