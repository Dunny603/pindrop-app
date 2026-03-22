import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, radius } from '../theme';
import { getUser, saveUser, getGames } from '../data/store';

export default function ProfileScreen({ navigation }) {
  const [user, setUser] = useState(null);
  const [name, setName] = useState('');
  const [editing, setEditing] = useState(false);
  const [stats, setStats] = useState({ played: 0, bestScore: 0, avgScore: 0 });

  useEffect(() => {
    getUser().then(u => { setUser(u); setName(u?.name || ''); });
    getGames().then(games => {
      const done = games.filter(g => g.status === 'done' && g.score);
      const best = done.length ? Math.max(...done.map(g => g.score)) : 0;
      const avg = done.length ? Math.round(done.reduce((s, g) => s + g.score, 0) / done.length) : 0;
      setStats({ played: done.length, bestScore: best, avgScore: avg });
    });
  }, []);

  async function saveName() {
    const updated = { ...user, name };
    await saveUser(updated);
    setUser(updated);
    setEditing(false);
  }

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#1A1A2E', '#0A0A0F']} style={styles.hero}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={colors.white} />
        </TouchableOpacity>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{(user?.name || 'U')[0].toUpperCase()}</Text>
        </View>
        {editing ? (
          <View style={styles.nameEditRow}>
            <TextInput style={styles.nameInput} value={name} onChangeText={setName} autoFocus />
            <TouchableOpacity onPress={saveName}>
              <Ionicons name="checkmark-circle" size={28} color={colors.green} />
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity style={styles.nameRow} onPress={() => setEditing(true)}>
            <Text style={styles.nameText}>{user?.name || 'Set your name'}</Text>
            <Ionicons name="pencil" size={14} color={colors.textMuted} />
          </TouchableOpacity>
        )}
      </LinearGradient>

      <View style={styles.stats}>
        <StatBox label="Games Played" value={stats.played} />
        <StatBox label="Best Score" value={stats.bestScore.toLocaleString()} />
        <StatBox label="Avg Score" value={stats.avgScore.toLocaleString()} />
      </View>
    </View>
  );
}

function StatBox({ label, value }) {
  return (
    <View style={styles.statBox}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  hero: { paddingTop: 60, paddingBottom: 32, alignItems: 'center', gap: 12 },
  backBtn: { position: 'absolute', top: 60, left: 16 },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.white, fontSize: 32, fontWeight: '900' },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  nameText: { color: colors.white, fontSize: 22, fontWeight: '800' },
  nameEditRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  nameInput: { color: colors.white, fontSize: 22, fontWeight: '800', borderBottomWidth: 1, borderBottomColor: colors.primary, minWidth: 150, textAlign: 'center' },
  stats: { flexDirection: 'row', padding: spacing.md, gap: 12 },
  statBox: { flex: 1, backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.cardBorder, padding: spacing.md, alignItems: 'center', gap: 4 },
  statValue: { color: colors.white, fontSize: 24, fontWeight: '900' },
  statLabel: { color: colors.textMuted, fontSize: 11, fontWeight: '700', textAlign: 'center' },
});
