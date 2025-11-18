import { GoogleGenerativeAI } from '@google/generative-ai';
import Constants from 'expo-constants';

// API key sources (priority):
// 1. process.env.GOOGLE_API_KEY (for local build-time envs)
// 2. Expo constants (app config extra) - expo: { extra: { GOOGLE_API_KEY } }
// Replace with your actual API key either via env or expo config / EAS secrets.
const API_KEY =
  (typeof process !== 'undefined' && process.env && process.env.GOOGLE_API_KEY) ||
  (Constants && ((Constants.expoConfig && Constants.expoConfig.extra && Constants.expoConfig.extra.GOOGLE_API_KEY) || (Constants.manifest && Constants.manifest.extra && Constants.manifest.extra.GOOGLE_API_KEY))) ||
  null;

class GeminiService {
  constructor() {
    if (!API_KEY) {
      // Fail early with a clear message so developers don't commit API keys to code
      console.warn('Google API key is not set. Please configure GOOGLE_API_KEY via environment variables or Expo app config.');
      this.genAI = null;
      this.model = null;
      return;
    }

    this.genAI = new GoogleGenerativeAI(API_KEY);
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
  }

  async generateWorkoutPlan(userProfile) {
    const prompt = `Generate a personalized workout plan for a user with the following profile:
- Fitness Level: ${userProfile.fitnessLevel || 'Intermediate'}
- Goals: ${userProfile.goals || 'General fitness'}
- Available Time: ${userProfile.availableTime || '30-45 minutes'}
- Equipment: ${userProfile.equipment || 'None (bodyweight)'}

Please provide:
1. 3-5 specific exercises
2. Sets and reps for each
3. Brief instructions
4. Estimated calories burned

Format as JSON with this structure:
{
  "workouts": [
    {
      "name": "Exercise name",
      "sets": 3,
      "reps": "12-15",
      "instructions": "How to perform",
      "calories": 50
    }
  ],
  "totalCalories": 200,
  "duration": "30 minutes"
}`;

    try {
      if (!this.model) {
        return this.getFallbackWorkout();
      }
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      // Extract JSON from response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      return this.getFallbackWorkout();
    } catch (error) {
      console.error('Error generating workout:', error);
      return this.getFallbackWorkout();
    }
  }

  async adjustGoals(currentActivity, currentGoals) {
    const prompt = `Based on current activity and goals, suggest adjustments:

Current Activity:
- Steps: ${currentActivity.steps}
- Calories burned: ${currentActivity.calories}
- Distance: ${currentActivity.distance} km

Current Goals:
- Steps goal: ${currentGoals.steps}
- Calories goal: ${currentGoals.calories}
- Distance goal: ${currentGoals.distance} km

Provide recommendations to adjust goals (increase, decrease, or maintain) with reasoning.
Format as JSON:
{
  "steps": { "newGoal": 12000, "change": "increase", "reason": "You're consistently exceeding your current goal" },
  "calories": { "newGoal": 2200, "change": "increase", "reason": "..." },
  "distance": { "newGoal": 6, "change": "increase", "reason": "..." }
}`;

    try {
      if (!this.model) {
        return this.getFallbackGoals(currentGoals);
      }
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      return this.getFallbackGoals(currentGoals);
    } catch (error) {
      console.error('Error adjusting goals:', error);
      return this.getFallbackGoals(currentGoals);
    }
  }

  async generateWorkoutFromGoals(fitnessGoals) {
    const prompt = `Generate a personalized workout plan based on these fitness goals:
"${fitnessGoals}"

Please provide:
1. 4-6 specific exercises tailored to these goals
2. Sets and reps for each exercise
3. Brief instructions for proper form
4. Estimated calories burned per exercise

Format as JSON with this structure:
{
  "workouts": [
    {
      "name": "Exercise name",
      "sets": 3,
      "reps": "12-15",
      "instructions": "How to perform with proper form",
      "calories": 50
    }
  ],
  "totalCalories": 250,
  "duration": "35 minutes"
}`;

    try {
      if (!this.model) {
        return this.getFallbackWorkout();
      }
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      // Extract JSON from response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      return this.getFallbackWorkout();
    } catch (error) {
      console.error('Error generating workout from goals:', error);
      return this.getFallbackWorkout();
    }
  }

  async getMotivationalMessage() {
    const messages = [
      "Push yourself, because no one else is going to do it for you!",
      "Great job! You're crushing your fitness goals!",
      "Every workout counts. Keep going!",
      "Your only limit is you. Keep pushing!",
      "The body achieves what the mind believes.",
    ];
    return messages[Math.floor(Math.random() * messages.length)];
  }

  getFallbackWorkout() {
    return {
      workouts: [
        {
          name: "Push-ups",
          sets: 3,
          reps: "12-15",
          instructions: "Keep your body straight, lower chest to ground",
          calories: 50,
        },
        {
          name: "Squats",
          sets: 3,
          reps: "15-20",
          instructions: "Keep your back straight, squat down to parallel",
          calories: 70,
        },
        {
          name: "Plank",
          sets: 3,
          reps: "30-60 seconds",
          instructions: "Hold your body straight in plank position",
          calories: 40,
        },
      ],
      totalCalories: 160,
      duration: "20 minutes",
    };
  }

  getFallbackGoals(currentGoals) {
    return {
      steps: { newGoal: currentGoals.steps, change: "maintain", reason: "Current goal is appropriate" },
      calories: { newGoal: currentGoals.calories, change: "maintain", reason: "Current goal is appropriate" },
      distance: { newGoal: currentGoals.distance, change: "maintain", reason: "Current goal is appropriate" },
    };
  }
}

export default new GeminiService();
