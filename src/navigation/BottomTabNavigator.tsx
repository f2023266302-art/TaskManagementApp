import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import Ionicons from '@react-native-vector-icons/ionicons/static';

import HomeScreen from '../screens/HomeScreen';
import TasksScreen from '../screens/TasksScreen';
import CalendarScreen from '../screens/CalendarScreen';
import StatisticsScreen from '../screens/StatisticsScreen';
import ProfileScreen from '../screens/ProfileScreen';

export type BottomTabParamList = {
  Home: undefined;
  Tasks: undefined;
  Calendar: undefined;
  Statistics: undefined;
  Profile: undefined;
};

const Tab = createBottomTabNavigator<BottomTabParamList>();

function BottomTabNavigator(): React.JSX.Element {
  return (
    <Tab.Navigator
      screenOptions={({route}) => ({
        headerShown: false,
        tabBarActiveTintColor: '#7C6FFF',
        tabBarInactiveTintColor: '#9490B5',
        tabBarHideOnKeyboard: true,

        tabBarIcon: ({focused, color, size}) => {
          const iconName =
            route.name === 'Home'
              ? focused ? 'home' : 'home-outline'
              : route.name === 'Tasks'
                ? focused ? 'checkbox' : 'checkbox-outline'
                : route.name === 'Calendar'
                  ? focused ? 'calendar' : 'calendar-outline'
                  : route.name === 'Statistics'
                    ? focused ? 'stats-chart' : 'stats-chart-outline'
                    : focused ? 'person' : 'person-outline';

          return (
            <Ionicons
              name={iconName}
              size={focused ? size + 2 : size}
              color={color}
            />
          );
        },

        tabBarStyle: {
          height: 72,
          paddingTop: 8,
          paddingBottom: 10,
          borderTopWidth: 1,
          borderTopColor: '#2A2A45',
          backgroundColor: '#161627',
          elevation: 16,
        },

        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
        },
      })}>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Tasks" component={TasksScreen} />
      <Tab.Screen name="Calendar" component={CalendarScreen} />
      <Tab.Screen name="Statistics" component={StatisticsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export default BottomTabNavigator;