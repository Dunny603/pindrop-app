import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, TextInput, ScrollView, ActivityIndicator, Share } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, radius } from '../theme';
import { BACKEND } from '../data/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

const DIFF_COLORS = { easy: '#2ECC71', medium: '#F39C12', hard: '#E74C3C' };

export default function DailyScreen() {
  const [challenge, setChallenge] = useState(null);
  const [loading, setLoading] = useState(true);
  const [guess, setGuess] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null); // { answer, score }
  const [todayDate, setTodayDate] = useState('');

  useEffect(() => { loadDaily(); }, []);

  async function loadDaily() {
    const today = new Date().toISOString().split('T')[0];
    setTodayDate(today);
    // Check if already played today
    const saved = await AsyncStorage.getItem('pindrop_daily_' + today);
    if (saved) {
      const { challenge, result } = JSON.parse(saved);
      setChallenge(challenge);
      setResult(result);
      setSubmitted(true);
      setLoading(false);
      return;
    }
    try {
      const res = await fetch(`${BACKEND}/api/daily`);
      const { challenge } = await res.json();
      setChallenge(challenge);
    } catch(e) {}
    setLoading(false);
  }

  async function submitGuess() {
    if (!guess.trim() || !challenge) return;
    setLoading(true);
    try {
      const res = await fetch(`${BACKEND}/api/daily/guess`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challengeId: challenge.id, guessText: guess.trim() }),
      });
      const data = await res.json();
      setResult(data);
      setSubmitted(true);
      // Save so they can't play twice today
      await AsyncStorage.setItem('pindrop_daily_' + todayDate, JSON.stringify({ challenge, result: data }));
    } catch(e) {}
    setLoading(false);
  }

  function scoreEmoji(score) {
    if (score >= 4000) return '🎯';
    if (score >= 3000) return '🔥';
    if (score >= 2000) return '💪';
    if (score >= 1000) return '👍';
    return '😅';
  }

  async function shareResult() {
    const emoji = scoreEmoji(result?.score || 0);
    await Share.share({
      message: `PinDrop Daily ${todayDate}\n${emoji} ${result?.score?.toLocaleString() || 0} pts\n\nI guessed: "${guess || result?.guessText}"\nAnswer: ${result?.answer}\n\nPlay at pindrop.app 📍`,
    });
  }

  if (loading) return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={styles.loadingText}>Loading today's challenge...</Text>
    </View>
  );

  if (!challenge) return (
    <View style={styles.center}>
      <Ionicons name="wifi-outline" size={48} color={colors.textMuted} />
      <Text style={styles.errorText}>Couldn't load today's challenge</Text>
      <TouchableOpacity onPress={loadDaily} style={styles.retryBtn}>
        <Text style={styles.retryText}>Retry</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <LinearGradient colors={['#1A1A2E','#0A0A0F']} style={styles.header}>
        <Text style={styles.dateText}>{todayDate}</Text>
        <Text style={styles.title}>📍 Daily PinDrop</Text>
        <Text style={styles.sub}>Guess where this photo was taken</Text>
        {challenge.difficulty && (
          <View style={[styles.diffBadge, { backgroundColor: DIFF_COLORS[challenge.difficulty] + '33', borderColor: DIFF_COLORS[challenge.difficulty] }]}>
            <Text style={[styles.diffText, { color: DIFF_COLORS[challenge.difficulty] }]}>{challenge.difficulty.toUpperCase()}</Text>
          </View>
        )}
      </LinearGradient>

      {/* Photo */}
      <Image source={{ uri: challenge.photo }} style={styles.photo} resizeMode="cover" />

      <View style={styles.content}>
        {/* Riddle */}
        <View style={styles.riddleCard}>
          <Ionicons name="help-circle-outline" size={20} color={colors.primary} />
          <Text style={styles.riddleText}>{challenge.riddle}</Text>
        </View>

        {/* Hint */}
        <View style={styles.hintCard}>
          <Ionicons name="bulb-outline" size={16} color="#F39C12" />
          <Text style={styles.hintText}>Hint: {challenge.hint}</Text>
        </View>

        {submitted && result ? (
          // Results
          <View style={styles.resultSection}>
            <Text style={styles.resultEmoji}>{scoreEmoji(result.score)}</Text>
            <Text style={styles.resultScore}>{result.score?.toLocaleString()} pts</Text>
            <View style={styles.answerCard}>
              <Text style={styles.answerLabel}>ANSWER</Text>
              <Text style={styles.answerText}>{result.answer}</Text>
            </View>
            <View style={styles.guessCard}>
              <Text style={styles.answerLabel}>YOUR GUESS</Text>
              <Text style={styles.guessText}>"{result.guessText || guess}"</Text>
            </View>
            <TouchableOpacity onPress={shareResult}>
              <LinearGradient colors={['#6C63FF','#9B59B6']} style={styles.shareBtn} start={{x:0,y:0}} end={{x:1,y:0}}>
                <Ionicons name="share-social" size={18} color={colors.white} />
                <Text style={styles.shareBtnText}>Share My Result</Text>
              </LinearGradient>
            </TouchableOpacity>
            <Text style={styles.comeBackText}>🕐 Come back tomorrow for a new challenge!</Text>
          </View>
        ) : (
          // Guess input
          <View style={styles.guessSection}>
            <Text style={styles.guessLabel}>YOUR GUESS</Text>
            <View style={styles.inputCard}>
              <Ionicons name="location-outline" size={20} color={colors.primary} />
              <TextInput
                style={styles.input}
                value={guess}
                onChangeText={setGuess}
                placeholder="Name the place..."
                placeholderTextColor={colors.textMuted}
                autoCorrect={false}
              />
            </View>
            <TouchableOpacity
              style={[styles.submitBtn, !guess.trim() && { opacity: 0.4 }]}
              onPress={submitGuess}
              disabled={!guess.trim() || loading}
            >
              <LinearGradient colors={['#6C63FF','#9B59B6']} style={styles.submitGradient} start={{x:0,y:0}} end={{x:1,y:0}}>
                <Ionicons name="checkmark-circle" size={20} color={colors.white} />
                <Text style={styles.submitText}>Submit Guess</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}
      </View>
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, backgroundColor: colors.background },
  loadingText: { color: colors.textSecondary, fontSize: 14 },
  errorText: { color: colors.textSecondary, fontSize: 15 },
  retryBtn: { backgroundColor: colors.primary, borderRadius: radius.md, paddingHorizontal: 24, paddingVertical: 10 },
  retryText: { color: colors.white, fontWeight: '800' },
  header: { paddingTop: 60, paddingBottom: 20, alignItems: 'center', gap: 6 },
  dateText: { color: colors.textMuted, fontSize: 11, fontWeight: '700', letterSpacing: 1.2 },
  title: { color: colors.white, fontSize: 26, fontWeight: '900' },
  sub: { color: colors.textSecondary, fontSize: 13 },
  diffBadge: { borderRadius: radius.full, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 4, marginTop: 4 },
  diffText: { fontSize: 10, fontWeight: '900', letterSpacing: 1.5 },
  photo: { width: '100%', height: 280 },
  content: { padding: spacing.md, gap: 12 },
  riddleCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.cardBorder, padding: spacing.md },
  riddleText: { flex: 1, color: colors.textPrimary, fontSize: 15, fontWeight: '600', lineHeight: 22 },
  hintCard: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(243,156,18,0.1)', borderRadius: radius.md, borderWidth: 1, borderColor: 'rgba(243,156,18,0.3)', padding: 12 },
  hintText: { color: '#F39C12', fontSize: 13, fontWeight: '600' },
  guessSection: { gap: 12 },
  guessLabel: { color: colors.textMuted, fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
  inputCard: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1.5, borderColor: colors.primary, padding: spacing.md },
  input: { flex: 1, color: colors.white, fontSize: 15, fontWeight: '600' },
  submitBtn: { borderRadius: radius.lg, overflow: 'hidden' },
  submitGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingVertical: 16 },
  submitText: { color: colors.white, fontSize: 16, fontWeight: '900' },
  resultSection: { alignItems: 'center', gap: 12 },
  resultEmoji: { fontSize: 56 },
  resultScore: { color: colors.white, fontSize: 42, fontWeight: '900', letterSpacing: -2 },
  answerCard: { width: '100%', backgroundColor: 'rgba(46,204,113,0.1)', borderRadius: radius.lg, borderWidth: 1, borderColor: 'rgba(46,204,113,0.4)', padding: spacing.md, gap: 4 },
  answerLabel: { color: colors.textMuted, fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
  answerText: { color: '#2ECC71', fontSize: 18, fontWeight: '900' },
  guessCard: { width: '100%', backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.cardBorder, padding: spacing.md, gap: 4 },
  guessText: { color: colors.textPrimary, fontSize: 16, fontWeight: '700' },
  shareBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, borderRadius: radius.lg, paddingVertical: 14, paddingHorizontal: 32 },
  shareBtnText: { color: colors.white, fontSize: 15, fontWeight: '900' },
  comeBackText: { color: colors.textMuted, fontSize: 13, textAlign: 'center', marginTop: 4 },
});
