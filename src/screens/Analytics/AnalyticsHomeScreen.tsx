import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, Platform, ScrollView } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useDispatch, useSelector } from 'react-redux';
import { useFocusEffect } from '@react-navigation/native';
import { RootState } from '../../store';
import ChartCard from '../../components/analytics/ChartCard';
import NutrientSummaryCard from '../../components/analytics/NutrientSummary';
import { setAnalyticsData } from '../../store/analyticsSlice';
import { getAnalyticsByPeriod, getNutrientSummary, AnalyticsPeriod } from '../../services/analyticsService';
import { NutrientSummary } from '../../types/analytics';

const AnalyticsHomeScreen = () => {
  const dispatch = useDispatch();
  const data = useSelector((state: RootState) => state.analytics.data);
  const [selectedPeriod, setSelectedPeriod] = useState<AnalyticsPeriod>('all');
  const [nutrientSummary, setNutrientSummary] = useState<NutrientSummary>({
    totalCalories: 0,
    totalProtein: 0,
    totalCarbs: 0,
    totalFat: 0,
    vitamins: [],
  });

  const loadData = useCallback(async () => {
    try {
      const analyticsData = await getAnalyticsByPeriod(selectedPeriod);
      dispatch(setAnalyticsData(analyticsData || []));
      
      const summary = await getNutrientSummary(selectedPeriod);
      setNutrientSummary(summary);
    } catch (error) {
      console.error('Error loading analytics data:', error);
      dispatch(setAnalyticsData([]));
    }
  }, [dispatch, selectedPeriod]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Refresh data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>Analytics</Text>
      </View>
      <View style={styles.pickerContainer}>
        <Text style={styles.pickerLabel}>Period:</Text>
        {Platform.OS === 'ios' ? (
          <Picker
            selectedValue={selectedPeriod}
            onValueChange={(value) => setSelectedPeriod(value as AnalyticsPeriod)}
            style={styles.picker}
            itemStyle={styles.pickerItem}
          >
            <Picker.Item label="Day" value="day" />
            <Picker.Item label="Week" value="week" />
            <Picker.Item label="Month" value="month" />
            <Picker.Item label="Year" value="year" />
            <Picker.Item label="All" value="all" />
          </Picker>
        ) : (
          <Picker
            selectedValue={selectedPeriod}
            onValueChange={(value) => setSelectedPeriod(value as AnalyticsPeriod)}
            style={styles.picker}
          >
            <Picker.Item label="Day" value="day" />
            <Picker.Item label="Week" value="week" />
            <Picker.Item label="Month" value="month" />
            <Picker.Item label="Year" value="year" />
            <Picker.Item label="All" value="all" />
          </Picker>
        )}
      </View>
      <ChartCard data={data} period={selectedPeriod} />
      <NutrientSummaryCard summary={nutrientSummary} period={selectedPeriod} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  pickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  pickerLabel: {
    fontSize: 16,
    marginRight: 10,
    fontWeight: '600',
  },
  picker: {
    flex: 1,
    height: Platform.OS === 'ios' ? 150 : 50,
  },
  pickerItem: {
    height: 150,
  },
});

export default AnalyticsHomeScreen;