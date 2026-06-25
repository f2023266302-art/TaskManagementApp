import React from 'react';
import {StatusBar} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {SafeAreaProvider} from 'react-native-safe-area-context';

import {TaskProvider} from './src/context/TaskContext';
import {UserProvider} from './src/context/UserContext';
import RootNavigator from './src/navigation/RootNavigator';

function App(): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#0D0D1A"
      />

      <UserProvider>
        <TaskProvider>
          <NavigationContainer>
            <RootNavigator />
          </NavigationContainer>
        </TaskProvider>
      </UserProvider>
    </SafeAreaProvider>
  );
}

export default App;