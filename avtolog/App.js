import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { supabase } from './lib/supabase';
import AuthScreen from './screens/AuthScreen';
import Dashboard from './screens/Dashboard';
import ActiveTrip from './screens/ActiveTrip';
import History from './screens/History';
import TripDetail from './screens/TripDetail';
import ManualTrip from './screens/ManualTrip';
import Stats from './screens/Stats';
import Settings from './screens/Settings';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const icon = (e) => () => <Text style={{ fontSize: 20 }}>{e}</Text>;

function Tabs() {
  return (
    <Tab.Navigator screenOptions={{ tabBarLabelStyle: { fontSize: 12 } }}>
      <Tab.Screen name="Domov" component={Dashboard} options={{ tabBarIcon: icon('🏠') }} />
      <Tab.Screen name="Zgodovina" component={History} options={{ tabBarIcon: icon('🗺️') }} />
      <Tab.Screen name="Statistika" component={Stats} options={{ tabBarIcon: icon('📊') }} />
      <Tab.Screen name="Nastavitve" component={Settings} options={{ tabBarIcon: icon('⚙️') }} />
    </Tab.Navigator>
  );
}

export default function App() {
  const [session, setSession] = useState(undefined);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  if (session === undefined) return <View style={{ flex: 1, justifyContent: 'center' }}><ActivityIndicator size="large" /></View>;

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <NavigationContainer>
        <Stack.Navigator>
          {!session ? (
            <Stack.Screen name="Prijava" component={AuthScreen} options={{ headerShown: false }} />
          ) : (
            <>
              <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
              <Stack.Screen name="ActiveTrip" component={ActiveTrip} options={{ title: 'Vožnja', headerBackVisible: false, gestureEnabled: false }} />
              <Stack.Screen name="TripDetail" component={TripDetail} options={{ title: 'Podrobnosti vožnje' }} />
              <Stack.Screen name="ManualTrip" component={ManualTrip} options={{ title: 'Ročni vnos vožnje' }} />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
