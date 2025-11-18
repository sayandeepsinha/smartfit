import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Dimensions,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../context/AppContext';
import SensorService from '../services/SensorService';

const { width } = Dimensions.get('window');

const LiveActivity = () => {
  const { activityData, updateActivityData, user } = useApp();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    // Start sensors
    SensorService.startPedometer((data) => {
      updateActivityData(data);
    });

    return () => {
      SensorService.stopAll();
    };
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate refresh
    setTimeout(() => setRefreshing(false), 1000);
  };

  const getProgressPercentage = (current, goal) => {
    return Math.min((current / goal) * 100, 100);
  };

  const ActivityCard = ({ icon, label, value, goal, color }) => {
    const percentage = getProgressPercentage(value, goal);

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardLabel}>{label}</Text>
        </View>
        <Text style={[styles.cardValue, { color }]}>{value}</Text>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              { width: `${percentage}%`, backgroundColor: color },
            ]}
          />
        </View>
        <Text style={styles.goalText}>Goal: {goal}</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
      <LinearGradient
        colors={['#FF8A4C', '#FFB84D']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>Live Activity</Text>
        <Text style={styles.headerSubtitle}>Track your daily progress</Text>
      </LinearGradient>

      <View style={styles.cardsContainer}>
        <ActivityCard
          label="Steps"
          value={activityData.steps}
          goal={user.goals.steps}
          color="#FF8A4C"
        />
        <ActivityCard
          label="Calories"
          value={activityData.calories}
          goal={user.goals.calories}
          color="#FFB84D"
        />
        <ActivityCard
          label="Distance (km)"
          value={activityData.distance}
          goal={user.goals.distance}
          color="#FFA726"
        />
      </View>

      <View style={styles.motivationCard}>
        <Text style={styles.motivationText}>
          It's a first step, but never the last.
        </Text>
      </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFAF5',
  },
  scrollView: {
    flex: 1,
    backgroundColor: '#FFFAF5',
  },
  contentContainer: {
    paddingBottom: Platform.OS === 'ios' ? 20 : 30,
  },
  header: {
    padding: 24,
    paddingTop: Platform.OS === 'ios' ? 60 : 50,
    paddingBottom: 28,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 6,
    letterSpacing: -0.5,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  headerSubtitle: {
    fontSize: 15,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '500',
    letterSpacing: 0.3,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  cardsContainer: {
    padding: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
  },
  cardValue: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#e5e7eb',
    borderRadius: 3,
    marginBottom: 6,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  goalText: {
    fontSize: 12,
    color: '#9ca3af',
  },
  motivationCard: {
    backgroundColor: '#FFF4E6',
    borderRadius: 12,
    padding: 14,
    marginHorizontal: 16,
    marginBottom: 20,
    alignItems: 'center',
    borderLeftWidth: 3,
    borderLeftColor: '#FF8A4C',
  },
  motivationText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#8B4513',
    textAlign: 'center',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
});

export default LiveActivity;
