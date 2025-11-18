import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';

const LogWorkout = () => {
  const { addWorkout } = useApp();
  const [formData, setFormData] = useState({
    exercise: '',
    duration: '',
    calories: '',
    notes: '',
  });

  const handleSubmit = () => {
    if (!formData.exercise || !formData.duration) {
      Alert.alert('Error', 'Please fill in exercise name and duration');
      return;
    }

    addWorkout({
      exercise: formData.exercise,
      duration: parseInt(formData.duration),
      calories: parseInt(formData.calories) || 0,
      notes: formData.notes,
    });

    Alert.alert('Success', 'Workout logged successfully!');
    
    setFormData({
      exercise: '',
      duration: '',
      calories: '',
      notes: '',
    });
  };

  const quickWorkouts = [
    { name: 'Running', calories: 300 },
    { name: 'Cycling', calories: 250 },
    { name: 'Swimming', calories: 400 },
    { name: 'Yoga', calories: 150 },
  ];

  const selectQuickWorkout = (workout) => {
    setFormData({
      ...formData,
      exercise: workout.name,
      calories: workout.calories.toString(),
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
        <Text style={styles.title}>Log Workout</Text>

      <View style={styles.quickSelect}>
        <Text style={styles.quickTitle}>Quick Select:</Text>
        <View style={styles.quickButtons}>
          {quickWorkouts.map((workout, index) => (
            <TouchableOpacity
              key={index}
              style={styles.quickButton}
              onPress={() => selectQuickWorkout(workout)}
            >
              <Text style={styles.quickButtonText}>{workout.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>Exercise Name *</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g., Running, Cycling"
          value={formData.exercise}
          onChangeText={(text) => setFormData({ ...formData, exercise: text })}
        />

        <Text style={styles.label}>Duration (minutes) *</Text>
        <TextInput
          style={styles.input}
          placeholder="30"
          keyboardType="numeric"
          value={formData.duration}
          onChangeText={(text) => setFormData({ ...formData, duration: text })}
        />

        <Text style={styles.label}>Calories Burned</Text>
        <TextInput
          style={styles.input}
          placeholder="200"
          keyboardType="numeric"
          value={formData.calories}
          onChangeText={(text) => setFormData({ ...formData, calories: text })}
        />

        <Text style={styles.label}>Notes</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="How did it feel?"
          multiline
          numberOfLines={3}
          value={formData.notes}
          onChangeText={(text) => setFormData({ ...formData, notes: text })}
        />

        <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
          <Text style={styles.submitButtonText}>Log Workout</Text>
        </TouchableOpacity>
      </View>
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
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#8B4513',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  quickSelect: {
    marginBottom: 24,
  },
  quickTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
    color: '#374151',
  },
  quickButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  quickButton: {
    backgroundColor: '#e0f2fe',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 6,
    marginBottom: 6,
  },
  quickButtonText: {
    color: '#0369a1',
    fontSize: 12,
    fontWeight: '500',
  },
  form: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#374151',
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 16,
    backgroundColor: '#fff',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  submitButton: {
    backgroundColor: '#FF8A4C',
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: 'center',
    marginTop: 8,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
});

export default LogWorkout;
