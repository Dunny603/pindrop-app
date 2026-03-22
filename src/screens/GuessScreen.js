import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, TextInput, ScrollView, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, radius } from '../theme';
import { submitGuess } from '../data/api';
import { updateGame } from '../data/store';

export default function GuessScreen({ route, navigation }) {
  const { game } = route.params;
  const [guess, setGuess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit() {
    if (!guess.trim()) return;
    setSubmitting(true);
    try {
      await submitGuess(game.id, guess.trim());
    } catch(e) {}
    await updateGame(game.id, { ...game, guessText: guess.trim(), status: 'waiting_approval' });
    setSubmitting(false);
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <View style={styles.container}>
        <LinearGradient colors={['#1A1A2E','#0A0A0F']} style={styles.waitHero}>
          <Ionicons name="time-outline" size={64} color={colors.primary} />
          <Text style={styles.waitTitle}>Guess Submitted!</Text>
          <Text style={styles.waitSub}>Waiting for {game.challengerName} to review your guess...</Text>
          <View style={styles.guessBubble}>
            <Text style={styles.guessBubbleLabel}>YOUR GUESS</Text>
            <Text style={styles.guessBubbleText}>"{guess}"</Text>
          </View>
          <Text style={styles.waitNote}>You'll find out if you were right once they approve it 🤞</Text>
        </LinearGradient>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Photo */}
      <View style={styles.photoWrap}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={colors.white} />
        </TouchableOpacity>
        {game.photo
          ? <Image source={{ uri: game.photo }} style={styles.photo} />
          : <View style={[styles.photo, { backgroundColor: colors.surface }]} />
        }
        <LinearGradient colors={['transparent','rgba(0,0,0,0.85)']} style={styles.photoGradient}>
          <Text style={styles.challengeText}>📍 Where is {game.challengerName}?</Text>
          {game.hint
            ? <Text style={styles.hintText}>💡 Hint: {game.hint}</Text>
            : <Text style={styles.hintText}>No hints — figure it out 😈</Text>
          }
        </LinearGradient>
      </View>

      <ScrollView style={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.sectionTitle}>YOUR GUESS</Text>
        <Text style={styles.sectionSub}>Name the place — be as specific as you can</Text>

        <View style={styles.inputCard}>
          <Ionicons name="location-outline" size={22} color={colors.primary} />
          <TextInput
            style={styles.input}
            value={guess}
            onChangeText={setGuess}
            placeholder="e.g. The Office Lounge, Dover NH"
            placeholderTextColor={colors.textMuted}
            multiline
            autoFocus
          />
          {guess.length > 0 && (
            <TouchableOpacity onPress={() => setGuess('')}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>
        <View style={{ height: 120 }} />
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.submitBtn, !guess.trim() && { opacity: 0.4 }]}
          onPress={handleSubmit}
          disabled={!guess.trim() || submitting}
        >
          <LinearGradient colors={['#6C63FF','#9B59B6']} style={styles.submitGradient} start={{x:0,y:0}} end={{x:1,y:0}}>
            {submitting
              ? <ActivityIndicator size="small" color="white" />
              : <><Ionicons name="checkmark-circle" size={22} color={colors.white} /><Text style={styles.submitText}>Lock In My Guess</Text></>
            }
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  waitHero: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: 16 },
  waitTitle: { color: colors.white, fontSize: 28, fontWeight: '900' },
  waitSub: { color: colors.textSecondary, fontSize: 15, textAlign: 'center' },
  guessBubble: { backgroundColor: colors.card, borderRadius: radius.xl, borderWidth: 1, borderColor: colors.primary, padding: spacing.lg, alignItems: 'center', gap: 6, marginTop: 8, width: '100%' },
  guessBubbleLabel: { color: colors.textMuted, fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
  guessBubbleText: { color: colors.white, fontSize: 20, fontWeight: '900', textAlign: 'center' },
  waitNote: { color: colors.textMuted, fontSize: 13, textAlign: 'center', marginTop: 4 },
  photoWrap: { height: 220, position: 'relative' },
  backBtn: { position: 'absolute', top: 52, left: 16, zIndex: 10, backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 20, padding: 6 },
  photo: { width: '100%', height: 220 },
  photoGradient: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 16, gap: 4 },
  challengeText: { color: colors.white, fontSize: 16, fontWeight: '900' },
  hintText: { color: 'rgba(255,255,255,0.7)', fontSize: 13 },
  scroll: { flex: 1, paddingHorizontal: spacing.md },
  sectionTitle: { color: colors.textMuted, fontSize: 11, fontWeight: '800', letterSpacing: 1.5, marginTop: spacing.lg, marginBottom: 4 },
  sectionSub: { color: colors.textSecondary, fontSize: 13, marginBottom: spacing.md },
  inputCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1.5, borderColor: colors.primary, padding: spacing.md },
  input: { flex: 1, color: colors.white, fontSize: 16, fontWeight: '600', minHeight: 50 },
  footer: { padding: spacing.md, paddingBottom: 36 },
  submitBtn: { borderRadius: radius.lg, overflow: 'hidden' },
  submitGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingVertical: 16 },
  submitText: { color: colors.white, fontSize: 16, fontWeight: '900' },
});
