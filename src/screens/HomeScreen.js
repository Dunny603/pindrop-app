import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Image } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius } from '../theme';
import { getGames, getUser, updateGame } from '../data/store';
import { fetchGame } from '../data/api';

export default function HomeScreen({ navigation }) {
  const [games, setGames] = useState([]);
  const [user, setUser] = useState(null);

  useFocusEffect(useCallback(() => {
    getGames().then(setGames);
    getUser().then(setUser);
  }, []));

  const activeGames = games.filter(g => g.status !== 'done');
  const completedGames = games.filter(g => g.status === 'done');

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient colors={['#1A1A2E', '#0A0A0F']} style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hey {user?.name || 'there'} 👋</Text>
          <Text style={styles.headerTitle}>PinDrop</Text>
        </View>
        <TouchableOpacity style={styles.avatarBtn} onPress={() => navigation.navigate('Profile')}>
          <Text style={styles.avatarText}>{(user?.name || 'U')[0].toUpperCase()}</Text>
        </TouchableOpacity>
      </LinearGradient>

      <FlatList
        data={[]}
        ListHeaderComponent={() => (
          <View>
            {/* New Game CTA */}
            <TouchableOpacity style={styles.newGameBtn} onPress={() => navigation.navigate('Camera')}>
              <LinearGradient colors={['#6C63FF', '#9B59B6']} style={styles.newGameGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                <Ionicons name="camera" size={28} color={colors.white} />
                <View>
                  <Text style={styles.newGameTitle}>Drop Your Location</Text>
                  <Text style={styles.newGameSub}>Take a photo · challenge friends to guess</Text>
                </View>
                <Ionicons name="arrow-forward" size={20} color="rgba(255,255,255,0.7)" />
              </LinearGradient>
            </TouchableOpacity>

            {/* Active Games */}
            {activeGames.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>YOUR TURN</Text>
                {activeGames.map(game => (
                  <GameCard key={game.id} game={game} onPress={() => navigation.navigate('Guess', { game })} />
                ))}
              </View>
            )}

            {/* Empty state */}
            {games.length === 0 && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyIcon}>📍</Text>
                <Text style={styles.emptyTitle}>No games yet</Text>
                <Text style={styles.emptyBody}>Drop your location and challenge a friend to guess where you are.</Text>
              </View>
            )}

            {/* Completed */}
            {completedGames.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>COMPLETED</Text>
                {completedGames.slice(0, 3).map(game => (
                  <GameCard key={game.id} game={game} completed onPress={() => navigation.navigate('Results', { game })} />
                ))}
              </View>
            )}
          </View>
        )}
        keyExtractor={(_, i) => String(i)}
        contentContainerStyle={{ paddingBottom: 100 }}
      />

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('Camera')}>
        <Ionicons name="add" size={28} color={colors.white} />
      </TouchableOpacity>
    </View>
  );
}

function GameCard({ game, completed, onPress }) {
  return (
    <TouchableOpacity style={styles.gameCard} onPress={onPress} activeOpacity={0.85}>
      {game.photo ? (
        <Image source={{ uri: game.photo }} style={styles.gameThumb} />
      ) : (
        <View style={[styles.gameThumb, { backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }]}>
          <Ionicons name="image-outline" size={24} color={colors.textMuted} />
        </View>
      )}
      <View style={styles.gameInfo}>
        <Text style={styles.gameTitle}>{game.challengerName || 'A friend'} challenged you</Text>
        <Text style={styles.gameSub}>{completed ? `Score: ${game.score || 0} pts` : 'Tap to guess'}</Text>
      </View>
      {!completed && (
        <View style={styles.yourTurnBadge}>
          <Text style={styles.yourTurnText}>Guess</Text>
        </View>
      )}
      {completed && (
        <View style={[styles.yourTurnBadge, { backgroundColor: 'rgba(46,204,113,0.2)' }]}>
          <Text style={[styles.yourTurnText, { color: colors.green }]}>{game.score}pts</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { paddingTop: 60, paddingBottom: 20, paddingHorizontal: spacing.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  greeting: { color: colors.textMuted, fontSize: 13, fontWeight: '600' },
  headerTitle: { color: colors.white, fontSize: 28, fontWeight: '900', letterSpacing: -0.5 },
  avatarBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.white, fontSize: 16, fontWeight: '900' },
  newGameBtn: { margin: spacing.md, borderRadius: radius.xl, overflow: 'hidden' },
  newGameGradient: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 20 },
  newGameTitle: { color: colors.white, fontSize: 17, fontWeight: '900' },
  newGameSub: { color: 'rgba(255,255,255,0.7)', fontSize: 12 },
  section: { paddingHorizontal: spacing.md, marginBottom: spacing.md },
  sectionTitle: { color: colors.textMuted, fontSize: 11, fontWeight: '800', letterSpacing: 1.5, marginBottom: spacing.sm },
  gameCard: { backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.cardBorder, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, marginBottom: 10 },
  gameThumb: { width: 56, height: 56, borderRadius: radius.md, overflow: 'hidden' },
  gameInfo: { flex: 1 },
  gameTitle: { color: colors.textPrimary, fontSize: 14, fontWeight: '700', marginBottom: 2 },
  gameSub: { color: colors.textSecondary, fontSize: 12 },
  yourTurnBadge: { backgroundColor: colors.primaryLight, borderRadius: radius.sm, paddingHorizontal: 10, paddingVertical: 6 },
  yourTurnText: { color: colors.primary, fontSize: 11, fontWeight: '800' },
  emptyState: { alignItems: 'center', padding: 40, gap: 12 },
  pendingApprovalCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: 'rgba(243,156,18,0.1)', borderRadius: radius.lg, borderWidth: 1, borderColor: 'rgba(243,156,18,0.4)', padding: spacing.md, marginBottom: 10 },
  pendingApprovalLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  pendingApprovalTitle: { color: colors.white, fontSize: 14, fontWeight: '800' },
  pendingApprovalSub: { color: '#F39C12', fontSize: 12 },
  emptyIcon: { fontSize: 48 },
  emptyTitle: { color: colors.textPrimary, fontSize: 20, fontWeight: '900' },
  emptyBody: { color: colors.textSecondary, fontSize: 14, textAlign: 'center', lineHeight: 22 },
  fab: { position: 'absolute', bottom: 90, right: spacing.md, width: 56, height: 56, borderRadius: 28, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', shadowColor: colors.primary, shadowOpacity: 0.5, shadowRadius: 12, elevation: 8 },
});
