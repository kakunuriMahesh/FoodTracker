import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/Home/HomeScreen';
import MonthCalendarScreen from '../screens/Calendar/MonthCalendarScreen';
import AnalyticsHomeScreen from '../screens/Analytics/AnalyticsHomeScreen';
import ProfileScreen from '../screens/Profile/ProfileScreen';
import { TouchableOpacity, Text, View } from 'react-native';

const Stack = createNativeStackNavigator();

const MainNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerStyle: {
          backgroundColor: '#0078ff',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={({ navigation }) => ({
          title: 'Food Tracker',
          headerRight: () => (
            <TouchableOpacity
              onPress={() => navigation.navigate('Profile')}
              style={{ marginRight: 15 }}
            >
              <Text style={{ fontSize: 20, borderWidth: 1, borderColor: '#fff', borderRadius: 50, paddingHorizontal: 5 }}>🧑‍💻</Text>
            </TouchableOpacity>
          ),
        })}
      />
      <Stack.Screen
        name="Calendar"
        component={MonthCalendarScreen}
        options={({ navigation }) => ({
          title: 'Calendar',
          headerRight: () => (
            <View style={{ flexDirection: 'row', marginRight: 15 }}>
              <TouchableOpacity
                onPress={() => navigation.navigate('Analytics')}
                style={{ marginRight: 20 }}
              >
                <Text style={{ fontSize: 20 }}>📊</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => navigation.navigate('Profile')}
              >
                <Text style={{ fontSize: 20, color: '#ff9800' }}>👤</Text>
              </TouchableOpacity>
            </View>
          ),
        })}
      />
      <Stack.Screen
        name="Analytics"
        component={AnalyticsHomeScreen}
        options={{ title: 'Analytics' }}
      />
      <Stack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: 'Profile' }}
      />
    </Stack.Navigator>
  );
};

export default MainNavigator;

