import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import BottomTabNavigator from './BottomTabNavigator';
import AddTaskScreen from '../screens/AddTaskScreen';
import EditTaskScreen from '../screens/EditTaskScreen';
import BotScreen from '../screens/BotScreen';

export type RootStackParamList = {
  MainTabs: undefined;
  AddTask: undefined;
  EditTask: {taskId: string};
  Bot: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

function RootNavigator(): React.JSX.Element {
  return (
    <Stack.Navigator
      screenOptions={{
        headerTintColor: '#F0EEFF',
        headerStyle: {
          backgroundColor: '#161627',
        },
        headerTitleStyle: {
          fontWeight: '800',
          color: '#F0EEFF',
        },
        headerShadowVisible: false,
        contentStyle: {
          backgroundColor: '#0D0D1A',
        },
      }}>
      <Stack.Screen
        name="MainTabs"
        component={BottomTabNavigator}
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="AddTask"
        component={AddTaskScreen}
        options={{
          title: 'Add New Task',
        }}
      />

      <Stack.Screen
        name="EditTask"
        component={EditTaskScreen}
        options={{title: 'Edit Task'}}
      />

      <Stack.Screen
        name="Bot"
        component={BotScreen}
        options={{
          title: 'Bolt — AI Guide',
          headerStyle: {backgroundColor: '#0D0D1A'},
          headerTintColor: '#A78BFA',
          headerTitleStyle: {fontWeight: '900', color: '#F0EEFF'},
        }}
      />
    </Stack.Navigator>
  );
}

export default RootNavigator;