import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import GoalAdjustment from '../components/GoalAdjustment';

const AIScreen = () => {
  return (
    <ScrollView style={styles.container}>
      <GoalAdjustment />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});

export default AIScreen;
