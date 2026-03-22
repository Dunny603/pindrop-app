import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, radius } from '../theme';
import { updateGame } from '../data/store';
import { approveGuess } from '../data/api';

export default function ApproveScreen({ route, navigation }) {
  const { game } = route.params;

  async function decide(approved) {
    const score = approved ? 5000 : 0;
    const updated = { ...game, approvedByCreator: approved, score, status: 'done' };
    try { await approveGuess(game.id, approved); } catch(e) {}
    await updateGame(game.id, updated);
    navigation.replace('Results', { game: updated });
  }

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#1A1A2E','#0A0A0F']} style={styles.hero}>
        <Ionicons name="help-circle-outline" size={60} color={colors.primary} />
        <Text style={styles.title}>{game.friendName} guessed!</Text>
        <Text style={styles.sub}>Is their answer close enough?</Text>
      </LinearGradient>

      {game.photo && <Image source={{ uri: game.photo }} style={styles.photo} />}

      <View style={styles.content}>
        <View style={styles.card}>
          <Text style={styles.cardLabel}>THEIR GUESS</Text>
          <Text style={styles.guessText}>"{game.guessText}"</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardLabel}>ACTUAL LOCATION</Text>
          <Text style={styles.actualText}>{game.actualPlace || '(not set)'}</Text>
        </View>

        <Text style={styles.question}>Do you accept this answer?</Text>

        <View style={styles.buttons}>
          <TouchableOpacity style={styles.noBtn} onPress={() => decide(false)}>
            <Ionicons name="close" size={24} color={colors.white} />
            <Text style={styles.noBtnText}>Nope ❌</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => decide(true)} style={{ flex: 1 }}>
            <LinearGradient colors={['#2ECC71','#27AE60']} style={styles.yesBtn} start={{x:0,y:0}} end={{x:1,y:0}}>
              <Ionicons name="checkmark" size={24} color={colors.white} />
              <Text style={styles.yesBtnText}>Close enough! ✅</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  hero: { paddingTop: 70, paddingBottom: 24, alignItems: 'center', gap: 8 },
  title: { color: colors.white, fontSize: 24, fontWeight: '900' },
  sub: { color: colors.textSecondary, fontSize: 14 },
  photo: { width: '100%', height: 130, opacity: 0.6 },
  content: { flex: 1, padding: spacing.md, gap: 14 },
  card: { backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.cardBorder, padding: spacing.md, gap: 6 },
  cardLabel: { color: colors.textMuted, fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
  guessText: { color: colors.primary, fontSize: 20, fontWeight: '900' },
  actualText: { color: colors.white, fontSize: 18, fontWeight: '700' },
  question: { color: colors.textSecondary, fontSize: 15, textAlign: 'center', marginTop: 4 },
  buttons: { flexDirection: 'row', gap: 12 },
  noBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#E74C3C', borderRadius: radius.lg, paddingVertical: 16 },
  noBtnText: { color: colors.white, fontSize: 15, fontWeight: '900' },
  yesBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: radius.lg, paddingVertical: 16 },
  yesBtnText: { color: colors.white, fontSize: 15, fontWeight: '900' },
});
