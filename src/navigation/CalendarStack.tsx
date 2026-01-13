import { createNativeStackNavigator } from '@react-navigation/native-stack';
import MonthCalendarScreen from '../screens/Calendar/MonthCalendarScreen';
import YearCalendarScreen from '../screens/Calendar/YearCalendarScreen';

const Stack = createNativeStackNavigator();

const CalendarStack = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen name="MonthCalendar" component={MonthCalendarScreen} />
      <Stack.Screen name="YearCalendar" component={YearCalendarScreen} />
    </Stack.Navigator>
  );
};

export default CalendarStack;