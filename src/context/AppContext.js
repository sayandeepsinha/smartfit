import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AppContext = createContext();

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState({
    name: 'User',
    goals: { steps: 10000, calories: 2000, distance: 5 },
  });

  const [workouts, setWorkouts] = useState([]);
  const [activityData, setActivityData] = useState({
    steps: 0,
    calories: 0,
    distance: 0,
    heartRate: 0,
  });

  const [suggestions, setSuggestions] = useState([]);
  const [weeklyProgress, setWeeklyProgress] = useState([]);

  // Load data from AsyncStorage
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const savedWorkouts = await AsyncStorage.getItem('workouts');
      const savedUser = await AsyncStorage.getItem('user');
      const savedProgress = await AsyncStorage.getItem('weeklyProgress');
      
      if (savedWorkouts) setWorkouts(JSON.parse(savedWorkouts));
      if (savedUser) setUser(JSON.parse(savedUser));
      if (savedProgress) setWeeklyProgress(JSON.parse(savedProgress));
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const saveData = async (key, data) => {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error('Error saving data:', error);
    }
  };

  const addWorkout = (workout) => {
    const newWorkout = {
      id: Date.now().toString(),
      ...workout,
      timestamp: new Date().toISOString(),
    };
    const updatedWorkouts = [newWorkout, ...workouts];
    setWorkouts(updatedWorkouts);
    saveData('workouts', updatedWorkouts);
    updateWeeklyProgress(newWorkout);
  };

  const updateWeeklyProgress = (workout) => {
    const today = new Date().toLocaleDateString('en-US', { weekday: 'short' });
    const existingDay = weeklyProgress.find(day => day.day === today);
    
    if (existingDay) {
      const updated = weeklyProgress.map(day =>
        day.day === today
          ? { ...day, calories: day.calories + (workout.calories || 0) }
          : day
      );
      setWeeklyProgress(updated);
      saveData('weeklyProgress', updated);
    } else {
      const newProgress = [...weeklyProgress, {
        day: today,
        calories: workout.calories || 0,
        steps: 0,
      }];
      setWeeklyProgress(newProgress);
      saveData('weeklyProgress', newProgress);
    }
  };

  const updateActivityData = (data) => {
    setActivityData(prev => ({ ...prev, ...data }));
  };

  const updateUserGoals = (goals) => {
    const updatedUser = { ...user, goals };
    setUser(updatedUser);
    saveData('user', updatedUser);
  };

  const value = {
    user,
    setUser,
    workouts,
    addWorkout,
    activityData,
    updateActivityData,
    suggestions,
    setSuggestions,
    weeklyProgress,
    setWeeklyProgress,
    updateUserGoals,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
