import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import DailyScreen from '../screens/DailyScreen';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme';
import { getUser } from '../data/store';
import { fetchGame } from '../data/api';

import SetupScreen from '../screens/SetupScreen';
import HomeScreen from '../screens/HomeScreen';
import CameraScreen from '../screens/CameraScreen';
import GuessScreen from '../screens/GuessScreen';
import ApproveScreen from '../screens/ApproveScreen';
import ResultsScreen from '../screens/ResultsScreen';
import ShareGameScreen from '../screens/ShareGameScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  return (
    <Tab.Navigator screenOptions={({ route }) => ({
      headerShown: false,
      tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.cardBorder, height: 80, paddingBottom: 20, paddingTop: 10 },
      tabBarActiveTintColor: colors.primary,
      tabBarInactiveTintColor: colors.textMuted,
      tabBarLabelStyle: { fontSize: 10, fontWeight: '700' },
      tabBarIcon: ({ color, size }) => {
        const icons = { Daily: 'today-outline', Friends: 'people-outline', Play: 'camera' };
        return <Ionicons name={icons[route.name] || 'ellipse'} size={22} color={color} />;
      },
    })}>
      <Tab.Screen name="Daily" component={DailyScreen} />
      <Tab.Screen name="Friends" component={HomeScreen} />
      <Tab.Screen name="Play" component={CameraScreen} options={{ title: 'Drop Pin' }} />
    </Tab.Navigator>
  );
}

export const navigationRef = React.createRef();

export default function Navigation() {
  const [initialRoute, setInitialRoute] = useState(null);
  const [pendingGame, setPendingGame] = useState(null);

  useEffect(() => {
    async function init() {
      // Check for ?game= in URL on web
      let gameId = null;
      if (typeof window !== 'undefined' && window.location && window.location.search) {
        try {
          const params = new URLSearchParams(window.location.search);
          gameId = params.get('game');
        } catch(e) {}
      }

      if (gameId) {
        try {
          const { game } = await fetchGame(gameId);
          if (game) {
            setPendingGame(game);
            setInitialRoute('Guess');
            return;
          }
        } catch(e) {}
      }

      const u = await getUser();
      setInitialRoute(u ? 'Main' : 'Setup');
    }
    init();
  }, []);

  if (!initialRoute) return null;

  return (
    <NavigationContainer>
      <Stack.Navigator
        ref={navigationRef}
        screenOptions={{ headerShown: false }}
        initialRouteName={pendingGame ? 'Guess' : initialRoute}
      >
        <Stack.Screen name="Setup" component={SetupScreen} />
        <Stack.Screen name="Main" component={MainTabs} />
        <Stack.Screen name="Camera" component={CameraScreen} />
        <Stack.Screen name="Guess">
          {props => <GuessScreen {...props} route={{ ...props.route, params: props.route.params || (pendingGame ? { game: pendingGame } : {}) }} />}
        </Stack.Screen>
        <Stack.Screen name="Results" component={ResultsScreen} />
        <Stack.Screen name="Approve" component={ApproveScreen} />
        <Stack.Screen name="ShareGame" component={ShareGameScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
