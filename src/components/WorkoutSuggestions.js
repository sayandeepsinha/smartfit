import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import GeminiService from '../services/GeminiService';

const WorkoutSuggestions = () => {
  const { user, setSuggestions } = useApp();
  const [loading, setLoading] = useState(false);
  const [workoutPlan, setWorkoutPlan] = useState(null);

  const generateWorkout = async () => {
    setLoading(true);
    try {
      const plan = await GeminiService.generateWorkoutPlan({
        fitnessLevel: 'Intermediate',
        goals: 'General fitness',
        availableTime: '30-45 minutes',
        equipment: 'None',
      });
      setWorkoutPlan(plan);
    } catch (error) {
      console.error('Error generating workout:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    generateWorkout();
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3b82f6" />
          <Text style={styles.loadingText}>Generating personalized workout...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
        <View style={styles.header}>
        <Text style={styles.title}>AI Workout Suggestions</Text>
        <TouchableOpacity style={styles.refreshButton} onPress={generateWorkout}>
          <Text style={styles.refreshButtonText}>Refresh</Text>
        </TouchableOpacity>
      </View>

      {workoutPlan && (
        <>
          <View style={styles.summary}>
            <Text style={styles.summaryText}>
              Duration: {workoutPlan.duration}
            </Text>
            <Text style={styles.summaryText}>
              Total Calories: {workoutPlan.totalCalories} kcal
            </Text>
          </View>

          {workoutPlan.workouts.map((workout, index) => (
            <View key={index} style={styles.workoutCard}>
              <Text style={styles.workoutName}>
                {index + 1}. {workout.name}
              </Text>
              <Text style={styles.workoutDetails}>
                {workout.sets} sets × {workout.reps} reps
              </Text>
              <Text style={styles.workoutInstructions}>
                {workout.instructions}
              </Text>
              <View style={styles.caloriesBadge}>
                <Text style={styles.caloriesText}>
                  {workout.calories} cal
                </Text>
              </View>
            </View>
          ))}
        </>
      )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFAF5',
  },
  container: {
    flex: 1,
    backgroundColor: '#FFFAF5',
  },
  contentContainer: {
    padding: 20,
    paddingTop: Platform.OS === 'ios' ? 10 : 20,
    paddingBottom: Platform.OS === 'ios' ? 20 : 30,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#9E9E9E',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  refreshButton: {
    backgroundColor: '#e0f2fe',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  refreshButtonText: {
    color: '#0369a1',
    fontSize: 12,
    fontWeight: '600',
  },
  summary: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  summaryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  workoutCard: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#3b82f6',
  },
  workoutName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  workoutDetails: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3b82f6',
    marginBottom: 8,
  },
  workoutInstructions: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
    marginBottom: 12,
  },
  caloriesBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#fef3c7',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  caloriesText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#92400e',
  },
});

export default WorkoutSuggestions;
