import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { View, Platform } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { AppProvider } from './src/context/AppContext';

import HomeScreen from './src/screens/HomeScreen';
import ProgressScreen from './src/screens/ProgressScreen';
import WorkoutScreen from './src/screens/WorkoutScreen';
import AIScreen from './src/screens/AIScreen';

const Tab = createBottomTabNavigator();

const TabIcon = ({ IconComponent, iconName, focused, color }) => (
  <IconComponent 
    name={iconName} 
    size={focused ? 22 : 20} 
    color={color}
  />
);

export default function App() {
  return (
    <AppProvider>
      <NavigationContainer>
        <StatusBar style="auto" />
        <Tab.Navigator
          screenOptions={{
            tabBarActiveTintColor: '#FF8A4C',
            tabBarInactiveTintColor: '#9CA3AF',
            tabBarStyle: {
              height: Platform.OS === 'ios' ? 85 : 85,
              backgroundColor: 'rgba(255, 255, 255, 0.7)',
              borderTopWidth: 2,
              borderLeftWidth: 2,
              borderRightWidth: 2,
              borderColor: '#FF8A4C',
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              elevation: 0,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: -2 },
              shadowOpacity: 0.05,
              shadowRadius: 8,
              paddingBottom: Platform.OS === 'ios' ? 25 : 15,
              paddingTop: 12,
              position: 'absolute',
              overflow: 'hidden',
            },
            tabBarBackground: () => (
              <BlurView
                intensity={80}
                tint="light"
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  backgroundColor: 'rgba(255, 138, 76, 0.05)',
                  borderTopLeftRadius: 20,
                  borderTopRightRadius: 20,
                  overflow: 'hidden',
                }}
              />
            ),
            tabBarLabelStyle: {
              fontSize: 12,
              fontWeight: '600',
              marginTop: 4,
              letterSpacing: 0.2,
              fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
            },
            tabBarShowLabel: true,
            headerShown: false,
          }}
        >
          <Tab.Screen
            name="Home"
            component={HomeScreen}
            options={{
              tabBarIcon: ({ focused, color }) => (
                <TabIcon 
                  IconComponent={Ionicons} 
                  iconName={focused ? "home" : "home-outline"} 
                  focused={focused} 
                  color={color} 
                />
              ),
            }}
          />
          <Tab.Screen
            name="Progress"
            component={ProgressScreen}
            options={{
              tabBarIcon: ({ focused, color }) => (
                <TabIcon 
                  IconComponent={Ionicons} 
                  iconName={focused ? "stats-chart" : "stats-chart-outline"} 
                  focused={focused} 
                  color={color} 
                />
              ),
            }}
          />
          <Tab.Screen
            name="Workout"
            component={WorkoutScreen}
            options={{
              tabBarIcon: ({ focused, color }) => (
                <TabIcon 
                  IconComponent={MaterialCommunityIcons} 
                  iconName={focused ? "dumbbell" : "dumbbell"} 
                  focused={focused} 
                  color={color} 
                />
              ),
            }}
          />
          <Tab.Screen
            name="AI Coach"
            component={AIScreen}
            options={{
              tabBarIcon: ({ focused, color }) => (
                <TabIcon 
                  IconComponent={Ionicons} 
                  iconName={focused ? "sparkles" : "sparkles-outline"} 
                  focused={focused} 
                  color={color} 
                />
              ),
            }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </AppProvider>
  );
}
