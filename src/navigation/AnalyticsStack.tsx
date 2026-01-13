import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AnalyticsHomeScreen from '../screens/Analytics/AnalyticsHomeScreen';
import DailyAnalytics from '../screens/Analytics/DailyAnalytics';
import WeeklyAnalytics from '../screens/Analytics/WeeklyAnalytics';
import MonthlyAnalytics from '../screens/Analytics/MonthlyAnalytics';

const Stack = createNativeStackNavigator();

const AnalyticsStack = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen name="AnalyticsHome" component={AnalyticsHomeScreen} />
      <Stack.Screen name="Daily" component={DailyAnalytics} />
      <Stack.Screen name="Weekly" component={WeeklyAnalytics} />
      <Stack.Screen name="Monthly" component={MonthlyAnalytics} />
    </Stack.Navigator>
  );
};

export default AnalyticsStack;