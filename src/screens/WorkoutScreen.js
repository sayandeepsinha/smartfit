import React from 'react';
import { View, StyleSheet } from 'react-native';
import LogWorkout from '../components/LogWorkout';

const WorkoutScreen = () => {
  return (
    <View style={styles.container}>
      <LogWorkout />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});

export default WorkoutScreen;
