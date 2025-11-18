import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  Platform,
  TextInput,
  KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import GeminiService from '../services/GeminiService';

const GoalAdjustment = () => {
  const { user, activityData, updateUserGoals } = useApp();
  const [loading, setLoading] = useState(false);
  const [workoutLoading, setWorkoutLoading] = useState(false);
  const [recommendations, setRecommendations] = useState(null);
  const [fitnessGoals, setFitnessGoals] = useState('');
  const [workoutPlan, setWorkoutPlan] = useState(null);
  const [isEditingGoals, setIsEditingGoals] = useState(false);
  const [editedGoals, setEditedGoals] = useState({
    steps: user.goals.steps.toString(),
    calories: user.goals.calories.toString(),
    distance: user.goals.distance.toString(),
  });

  const analyzeGoals = async () => {
    setLoading(true);
    try {
      const recs = await GeminiService.adjustGoals(activityData, user.goals);
      setRecommendations(recs);
    } catch (error) {
      console.error('Error analyzing goals:', error);
      Alert.alert('Error', 'Failed to analyze goals');
    } finally {
      setLoading(false);
    }
  };

  const generateWorkoutFromGoals = async () => {
    if (!fitnessGoals.trim()) {
      Alert.alert('Error', 'Please enter your fitness goals');
      return;
    }

    setWorkoutLoading(true);
    try {
      const plan = await GeminiService.generateWorkoutFromGoals(fitnessGoals);
      setWorkoutPlan(plan);
    } catch (error) {
      console.error('Error generating workout:', error);
      Alert.alert('Error', 'Failed to generate workout plan');
    } finally {
      setWorkoutLoading(false);
    }
  };

  const applyRecommendations = () => {
    if (recommendations) {
      const newGoals = {
        steps: recommendations.steps.newGoal,
        calories: recommendations.calories.newGoal,
        distance: recommendations.distance.newGoal,
      };
      updateUserGoals(newGoals);
      Alert.alert('Success', 'Goals updated successfully!');
      setRecommendations(null);
    }
  };

  const saveEditedGoals = () => {
    const newGoals = {
      steps: parseInt(editedGoals.steps) || user.goals.steps,
      calories: parseInt(editedGoals.calories) || user.goals.calories,
      distance: parseFloat(editedGoals.distance) || user.goals.distance,
    };
    updateUserGoals(newGoals);
    setIsEditingGoals(false);
    Alert.alert('Success', 'Goals updated successfully!');
  };

  const cancelEditGoals = () => {
    setEditedGoals({
      steps: user.goals.steps.toString(),
      calories: user.goals.calories.toString(),
      distance: user.goals.distance.toString(),
    });
    setIsEditingGoals(false);
  };

  const getChangeColor = (change) => {
    switch (change) {
      case 'increase':
        return '#10b981';
      case 'decrease':
        return '#ef4444';
      default:
        return '#6b7280';
    }
  };

  const getChangeIcon = (change) => {
    switch (change) {
      case 'increase':
        return '↑';
      case 'decrease':
        return '↓';
      default:
        return '→';
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView 
          style={styles.container} 
          contentContainerStyle={styles.contentContainer}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled={true}
        >
        <Text style={styles.title}>AI Goal Adjustment</Text>

      {/* New Workout Recommendation Section */}
      <View style={styles.workoutSection}>
        <Text style={styles.sectionTitle}>Your Fitness Goals</Text>
        <Text style={styles.description}>
          Get a personalized workout based on your profile and goals.
        </Text>
        
        <TextInput
          style={styles.goalsInput}
          placeholder="E.g., Lose 5kg and build muscle, improve endurance, get stronger..."
          placeholderTextColor="#9ca3af"
          multiline
          numberOfLines={4}
          value={fitnessGoals}
          onChangeText={setFitnessGoals}
        />

        <TouchableOpacity
          style={styles.generateButton}
          onPress={generateWorkoutFromGoals}
          disabled={workoutLoading}
        >
          {workoutLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.generateButtonText}>
              Generate Workout
            </Text>
          )}
        </TouchableOpacity>

        {workoutPlan && (
          <View style={styles.workoutPlanContainer}>
            <Text style={styles.planTitle}>Your Personalized Workout Plan</Text>
            
            <View style={styles.planSummary}>
              <Text style={styles.planDetail}>Duration: {workoutPlan.duration}</Text>
              <Text style={styles.planDetail}>Total Calories: {workoutPlan.totalCalories} kcal</Text>
            </View>

            {workoutPlan.workouts.map((workout, index) => (
              <View key={index} style={styles.workoutItem}>
                <Text style={styles.workoutName}>
                  {index + 1}. {workout.name}
                </Text>
                <Text style={styles.workoutSets}>
                  {workout.sets} sets × {workout.reps} reps
                </Text>
                <Text style={styles.workoutInstructions}>
                  {workout.instructions}
                </Text>
                <View style={styles.caloriesBadge}>
                  <Text style={styles.caloriesText}>{workout.calories} cal</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>

      <View style={styles.divider} />

      {/* Existing Goal Adjustment Section */}
      <View style={styles.currentGoals}>
        <View style={styles.goalsHeader}>
          <Text style={styles.sectionTitle}>Current Goals</Text>
          <TouchableOpacity 
            onPress={() => setIsEditingGoals(!isEditingGoals)}
            style={styles.editButton}
          >
            <Text style={styles.editButtonText}>
              {isEditingGoals ? 'Cancel' : 'Edit'}
            </Text>
          </TouchableOpacity>
        </View>

        {isEditingGoals ? (
          <>
            <View style={styles.editGoalRow}>
              <Text style={styles.goalLabel}>Steps:</Text>
              <TextInput
                style={styles.goalInput}
                value={editedGoals.steps}
                onChangeText={(text) => setEditedGoals({...editedGoals, steps: text})}
                keyboardType="numeric"
                placeholder="10000"
              />
            </View>
            <View style={styles.editGoalRow}>
              <Text style={styles.goalLabel}>Calories:</Text>
              <TextInput
                style={styles.goalInput}
                value={editedGoals.calories}
                onChangeText={(text) => setEditedGoals({...editedGoals, calories: text})}
                keyboardType="numeric"
                placeholder="2000"
              />
            </View>
            <View style={styles.editGoalRow}>
              <Text style={styles.goalLabel}>Distance (km):</Text>
              <TextInput
                style={styles.goalInput}
                value={editedGoals.distance}
                onChangeText={(text) => setEditedGoals({...editedGoals, distance: text})}
                keyboardType="decimal-pad"
                placeholder="5.0"
              />
            </View>
            <TouchableOpacity
              style={styles.saveGoalsButton}
              onPress={saveEditedGoals}
            >
              <Text style={styles.saveGoalsButtonText}>Save Goals</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <View style={styles.goalRow}>
              <Text style={styles.goalLabel}>Steps:</Text>
              <Text style={styles.goalValue}>{user.goals.steps}</Text>
            </View>
            <View style={styles.goalRow}>
              <Text style={styles.goalLabel}>Calories:</Text>
              <Text style={styles.goalValue}>{user.goals.calories}</Text>
            </View>
            <View style={styles.goalRow}>
              <Text style={styles.goalLabel}>Distance:</Text>
              <Text style={styles.goalValue}>{user.goals.distance} km</Text>
            </View>
          </>
        )}
      </View>

      <TouchableOpacity
        style={styles.analyzeButton}
        onPress={analyzeGoals}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.analyzeButtonText}>
            Analyze & Get Recommendations
          </Text>
        )}
      </TouchableOpacity>

      {recommendations && (
        <View style={styles.recommendations}>
          <Text style={styles.sectionTitle}>AI Recommendations</Text>

          <View style={styles.recommendationCard}>
            <View style={styles.recommendationHeader}>
              <Text style={styles.recommendationType}>Steps</Text>
              <Text
                style={[
                  styles.changeIndicator,
                  { color: getChangeColor(recommendations.steps.change) },
                ]}
              >
                {getChangeIcon(recommendations.steps.change)}{' '}
                {recommendations.steps.change}
              </Text>
            </View>
            <Text style={styles.newGoal}>
              New Goal: {recommendations.steps.newGoal}
            </Text>
            <Text style={styles.reason}>{recommendations.steps.reason}</Text>
          </View>

          <View style={styles.recommendationCard}>
            <View style={styles.recommendationHeader}>
              <Text style={styles.recommendationType}>Calories</Text>
              <Text
                style={[
                  styles.changeIndicator,
                  { color: getChangeColor(recommendations.calories.change) },
                ]}
              >
                {getChangeIcon(recommendations.calories.change)}{' '}
                {recommendations.calories.change}
              </Text>
            </View>
            <Text style={styles.newGoal}>
              New Goal: {recommendations.calories.newGoal}
            </Text>
            <Text style={styles.reason}>{recommendations.calories.reason}</Text>
          </View>

          <View style={styles.recommendationCard}>
            <View style={styles.recommendationHeader}>
              <Text style={styles.recommendationType}>Distance</Text>
              <Text
                style={[
                  styles.changeIndicator,
                  { color: getChangeColor(recommendations.distance.change) },
                ]}
              >
                {getChangeIcon(recommendations.distance.change)}{' '}
                {recommendations.distance.change}
              </Text>
            </View>
            <Text style={styles.newGoal}>
              New Goal: {recommendations.distance.newGoal} km
            </Text>
            <Text style={styles.reason}>{recommendations.distance.reason}</Text>
          </View>

          <TouchableOpacity
            style={styles.applyButton}
            onPress={applyRecommendations}
          >
            <Text style={styles.applyButtonText}>Apply Recommendations</Text>
          </TouchableOpacity>
        </View>
      )}
      </ScrollView>
      </KeyboardAvoidingView>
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
    paddingBottom: 100,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#8B4513',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  currentGoals: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  goalsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  editButton: {
    backgroundColor: '#e0e7ff',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  editButtonText: {
    color: '#4f46e5',
    fontSize: 12,
    fontWeight: '600',
  },
  editGoalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  goalInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 8,
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
    backgroundColor: '#fff',
    minWidth: 100,
    textAlign: 'right',
  },
  saveGoalsButton: {
    backgroundColor: '#10b981',
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 20,
    alignItems: 'center',
    marginTop: 8,
  },
  saveGoalsButtonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#374151',
  },
  goalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  goalLabel: {
    fontSize: 16,
    color: '#6b7280',
  },
  goalValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  analyzeButton: {
    backgroundColor: '#FFB84D',
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: 'center',
    marginBottom: 20,
  },
  analyzeButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  recommendations: {
    marginTop: 10,
  },
  recommendationCard: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#3b82f6',
  },
  recommendationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  recommendationType: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  changeIndicator: {
    fontSize: 14,
    fontWeight: '600',
  },
  newGoal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#3b82f6',
    marginBottom: 8,
  },
  reason: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
  },
  applyButton: {
    backgroundColor: '#10b981',
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: 'center',
    marginTop: 8,
  },
  applyButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  workoutSection: {
    marginBottom: 24,
  },
  description: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 16,
    lineHeight: 20,
  },
  goalsInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    backgroundColor: '#fff',
    marginBottom: 16,
    minHeight: 100,
    textAlignVertical: 'top',
    color: '#1f2937',
  },
  generateButton: {
    backgroundColor: '#FF8A4C',
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: 'center',
    marginBottom: 20,
  },
  generateButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  workoutPlanContainer: {
    backgroundColor: '#FFF4E6',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#FF8A4C',
  },
  planTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 12,
  },
  planSummary: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  planDetail: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },
  workoutItem: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  workoutName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 6,
  },
  workoutSets: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8b5cf6',
    marginBottom: 6,
  },
  workoutInstructions: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 18,
    marginBottom: 8,
  },
  caloriesBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#fef3c7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  caloriesText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#92400e',
  },
  divider: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginVertical: 24,
  },
});

export default GoalAdjustment;
