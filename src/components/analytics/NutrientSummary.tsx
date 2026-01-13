import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { NutrientSummary } from '../../types/analytics';

interface NutrientSummaryProps {
  summary: NutrientSummary;
  period: string;
}

const NutrientSummaryCard: React.FC<NutrientSummaryProps> = ({ summary, period }) => {
  const periodLabel = period.charAt(0).toUpperCase() + period.slice(1);
  const hasData = summary.totalCalories > 0 || summary.totalProtein > 0 || summary.totalCarbs > 0 || summary.totalFat > 0;

  if (!hasData) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>{periodLabel} Nutrient Summary</Text>
        <View style={styles.emptySection}>
          <Text style={styles.emptyText}>No nutrient data available for this period</Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>{periodLabel} Nutrient Summary</Text>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Macronutrients</Text>
        
        <View style={styles.nutrientRow}>
          <Text style={styles.nutrientLabel}>Calories</Text>
          <Text style={styles.nutrientValue}>{summary.totalCalories.toFixed(0)} cal</Text>
        </View>
        
        <View style={styles.nutrientRow}>
          <Text style={styles.nutrientLabel}>Protein</Text>
          <Text style={styles.nutrientValue}>{summary.totalProtein.toFixed(1)} g</Text>
        </View>
        
        <View style={styles.nutrientRow}>
          <Text style={styles.nutrientLabel}>Carbohydrates</Text>
          <Text style={styles.nutrientValue}>{summary.totalCarbs.toFixed(1)} g</Text>
        </View>
        
        <View style={styles.nutrientRow}>
          <Text style={styles.nutrientLabel}>Fat</Text>
          <Text style={styles.nutrientValue}>{summary.totalFat.toFixed(1)} g</Text>
        </View>
      </View>

      {summary.vitamins && summary.vitamins.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Vitamins</Text>
          <View style={styles.vitaminContainer}>
            {summary.vitamins.map((vitamin, index) => (
              <View key={index} style={styles.vitaminTag}>
                <Text style={styles.vitaminText}>{vitamin}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 15,
    backgroundColor: '#f8f9fa',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  section: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
    color: '#0078ff',
  },
  nutrientRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  nutrientLabel: {
    fontSize: 16,
    color: '#666',
  },
  nutrientValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  vitaminContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  vitaminTag: {
    backgroundColor: '#e3f2fd',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  vitaminText: {
    fontSize: 14,
    color: '#1976d2',
    fontWeight: '500',
  },
  emptySection: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginTop: 10,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
});

export default NutrientSummaryCard;

