import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions, Platform, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LineChart } from 'react-native-chart-kit';
import { useApp } from '../context/AppContext';

const MOTIVATIONAL_QUOTES = [
  "Every workout counts. You're one step closer to your goal!",
  "The body achieves what the mind believes.",
  "Success is the sum of small efforts repeated day in and day out.",
  "Don't wish for it. Work for it.",
  "Your only limit is you. Keep pushing!",
  "The difference between try and triumph is a little umph!",
  "Sweat is just fat crying.",
  "Push yourself because no one else is going to do it for you.",
  "Great things never come from comfort zones.",
  "The only bad workout is the one that didn't happen.",
  "Believe in yourself and you will be unstoppable.",
  "Strive for progress, not perfection.",
  "You don't have to be great to start, but you have to start to be great.",
  "The pain you feel today will be the strength you feel tomorrow.",
  "Make yourself proud.",
];

const ProgressCharts = () => {
  const { weeklyProgress, activityData, user } = useApp();
  const [currentQuote, setCurrentQuote] = useState(MOTIVATIONAL_QUOTES[0]);

  useEffect(() => {
    // Function to get a random quote different from current
    const getRandomQuote = () => {
      let newQuote;
      do {
        newQuote = MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)];
      } while (newQuote === currentQuote && MOTIVATIONAL_QUOTES.length > 1);
      return newQuote;
    };

    // Set up interval to change quote every 2 seconds
    const quoteInterval = setInterval(() => {
      setCurrentQuote(getRandomQuote());
    }, 2000);

    // Cleanup interval on unmount
    return () => clearInterval(quoteInterval);
  }, [currentQuote]);

  const chartData = {
    labels: weeklyProgress.length > 0 
      ? weeklyProgress.map(d => d.day)
      : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{
      data: weeklyProgress.length > 0
        ? weeklyProgress.map(d => d.calories || 0)
        : [0, 0, 0, 0, 0, 0, 0],
    }],
  };

  const screenWidth = Dimensions.get('window').width - 72; // 40 (container padding) + 32 (chartContainer padding)

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
        <Text style={styles.title}>Weekly Progress</Text>

        {/* Motivational Quote Section */}
        <View style={styles.quoteContainer}>
          <Text style={styles.quoteText}>{currentQuote}</Text>
        </View>
      
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>Calories Burned</Text>
        <LineChart
          data={chartData}
          width={screenWidth}
          height={220}
          chartConfig={{
            backgroundColor: '#fff',
            backgroundGradientFrom: '#fff',
            backgroundGradientTo: '#fff',
            decimalPlaces: 0,
            color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
            labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
            style: { borderRadius: 16 },
            propsForDots: {
              r: '6',
              strokeWidth: '2',
              stroke: '#3b82f6',
            },
          }}
          bezier
          style={styles.chart}
        />
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{activityData.steps}</Text>
          <Text style={styles.statLabel}>Steps Today</Text>
          <Text style={styles.statGoal}>Goal: {user.goals.steps}</Text>
        </View>
        
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{activityData.calories}</Text>
          <Text style={styles.statLabel}>Calories</Text>
          <Text style={styles.statGoal}>Goal: {user.goals.calories}</Text>
        </View>
        
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{activityData.distance}</Text>
          <Text style={styles.statLabel}>Distance (km)</Text>
          <Text style={styles.statGoal}>Goal: {user.goals.distance}</Text>
        </View>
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
  quoteContainer: {
    backgroundColor: '#FF8A4C',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    alignItems: 'center',
    shadowColor: '#FF8A4C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  quoteIcon: {
    fontSize: 32,
    marginBottom: 12,
  },
  quoteText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 16,
    fontStyle: 'italic',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  refreshQuoteButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  refreshQuoteText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '600',
  },
  chartContainer: {
    backgroundColor: '#FFF4E6',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    color: '#8B4513',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  statCard: {
    backgroundColor: '#FFF4E6',
    borderRadius: 12,
    padding: 16,
    width: '31%',
    alignItems: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF8A4C',
    marginBottom: 4,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  statLabel: {
    fontSize: 12,
    color: '#9E9E9E',
    marginBottom: 4,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  statGoal: {
    fontSize: 10,
    color: '#9E9E9E',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
});

export default ProgressCharts;
