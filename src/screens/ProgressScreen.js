import React from 'react';
import { View, StyleSheet } from 'react-native';
import ProgressCharts from '../components/ProgressCharts';

const ProgressScreen = () => {
  return (
    <View style={styles.container}>
      <ProgressCharts />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});

export default ProgressScreen;
