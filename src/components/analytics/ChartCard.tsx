// import React from 'react';
// import { View, Dimensions } from 'react-native';
// import { LineChart } from 'react-native-chart-kit';
// import { AnalyticsData } from '../../types/analytics';

// interface ChartCardProps {
//   data: AnalyticsData[];
// }

// const screenWidth = Dimensions.get('window').width;

// const ChartCard: React.FC<ChartCardProps> = ({ data }) => {
//   const chartData = {
//     labels: data.map(d => d.date),
//     datasets: [{ data: data.map(d => d.calories) }],
//   };

//   return (
//     <View>
//       <LineChart
//         data={chartData}
//         width={screenWidth - 20}
//         height={220}
//         chartConfig={{ backgroundColor: '#fff', backgroundGradientFrom: '#fff', backgroundGradientTo: '#fff', color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})` }}
//       />
//     </View>
//   );
// };

// export default ChartCard;

import React from 'react';
import { View, Text, Dimensions } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { AnalyticsData } from '../../types/analytics';
import { AnalyticsPeriod } from '../../services/analyticsService';

interface ChartCardProps {
  data: AnalyticsData[];
  period?: AnalyticsPeriod;
}

const screenWidth = Dimensions.get('window').width - 40;

const ChartCard: React.FC<ChartCardProps> = ({ data, period = 'all' }) => {
  // Filter valid data first
  const validData = data ? data.filter(d => d && d.calories > 0) : [];
  
  // If no valid data
  if (validData.length === 0) {
    return (
      <View style={{ padding: 40, alignItems: 'center', backgroundColor: '#f8f9fa', margin: 20, borderRadius: 15 }}>
        <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#666' }}>
          No intake data yet!
        </Text>
        <Text style={{ fontSize: 16, color: '#888', marginTop: 10, textAlign: 'center' }}>
          Start adding food in the Calendar tab to see your daily calories chart 🍛
        </Text>
      </View>
    );
  }

  // Format labels based on period
  const formatLabel = (dateString: string): string => {
    const date = new Date(dateString + 'T00:00:00');
    switch (period) {
      case 'day':
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      case 'week':
        return date.toLocaleDateString('en-US', { weekday: 'short' });
      case 'month':
        return date.getDate().toString();
      case 'year':
        return date.toLocaleDateString('en-US', { month: 'short' });
      case 'all':
      default:
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  const getTitle = (): string => {
    const periodNames: Record<AnalyticsPeriod, string> = {
      day: 'Daily',
      week: 'Weekly',
      month: 'Monthly',
      year: 'Yearly',
      all: 'All Time',
    };
    return `${periodNames[period]} Calories (${validData.length} ${period === 'day' ? 'entry' : 'entries'})`;
  };

  const chartData = {
    labels: validData.map(formatLabel),
    datasets: [
      {
        data: validData.map(d => d.calories),
        color: (opacity = 1) => `rgba(0, 120, 255, ${opacity})`,
        strokeWidth: 3,
      },
    ],
  };

  return (
    <View style={{ padding: 15 }}>
      <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 15, textAlign: 'center' }}>
        {getTitle()}
      </Text>
      <LineChart
        data={chartData}
        width={screenWidth}
        height={260}
        yAxisSuffix=" cal"
        yAxisInterval={1}
        chartConfig={{
          backgroundColor: '#ffffff',
          backgroundGradientFrom: '#ffffff',
          backgroundGradientTo: '#f0f8ff',
          decimalPlaces: 0,
          color: (opacity = 1) => `rgba(0, 120, 255, ${opacity})`,
          labelColor: () => '#333333',
          style: { borderRadius: 16 },
          propsForDots: {
            r: '6',
            strokeWidth: '2',
            stroke: '#0078ff',
          },
          propsForBackgroundLines: {
            stroke: '#e0e0e0',
          },
        }}
        bezier
        style={{
          borderRadius: 16,
          elevation: 3,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
        }}
      />
    </View>
  );
};

export default ChartCard;