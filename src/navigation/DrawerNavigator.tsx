import { createDrawerNavigator } from '@react-navigation/drawer';
import CalendarStack from './CalendarStack';
import AnalyticsStack from './AnalyticsStack';
import ProfileScreen from '../screens/Profile/ProfileScreen';

const Drawer = createDrawerNavigator();

const DrawerNavigator = () => {
  return (
    <Drawer.Navigator initialRouteName="Calendar">
      <Drawer.Screen name="Calendar" component={CalendarStack} />
      <Drawer.Screen name="Analytics" component={AnalyticsStack} />
      <Drawer.Screen name="Profile" component={ProfileScreen} />
    </Drawer.Navigator>
  );
};

export default DrawerNavigator;