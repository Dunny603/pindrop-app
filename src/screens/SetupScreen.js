import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius } from '../theme';
import { saveUser } from '../data/store';

export default function SetupScreen({ navigation }) {
  const [name, setName] = useState('');

  async function handleStart() {
    if (!name.trim()) return;
    await saveUser({ name: name.trim(), createdAt: Date.now() });
    navigation.replace('Main');
  }

  return (
    <LinearGradient colors={['#1A1A2E', '#0D0D1A']} style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.icon}>📍</Text>
        <Text style={styles.title}>PinDrop</Text>
        <Text style={styles.sub}>Challenge friends to guess{'\n'}exactly where you are</Text>

        <View style={styles.form}>
          <Text style={styles.label}>WHAT'S YOUR NAME?</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Enter your name"
            placeholderTextColor={colors.textMuted}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={handleStart}
          />
        </View>

        <TouchableOpacity
          style={[styles.startBtn, !name.trim() && { opacity: 0.4 }]}
          onPress={handleStart}
          disabled={!name.trim()}
        >
          <LinearGradient colors={['#6C63FF', '#9B59B6']} style={styles.startGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
            <Text style={styles.startBtnText}>Let's Play</Text>
            <Ionicons name="arrow-forward" size={20} color={colors.white} />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: 16 },
  icon: { fontSize: 72, marginBottom: 8 },
  title: { color: colors.white, fontSize: 42, fontWeight: '900', letterSpacing: -1 },
  sub: { color: colors.textSecondary, fontSize: 16, textAlign: 'center', lineHeight: 24, marginBottom: 16 },
  form: { width: '100%', gap: 10 },
  label: { color: colors.textMuted, fontSize: 10, fontWeight: '800', letterSpacing: 1.5 },
  input: { backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.cardBorder, paddingHorizontal: spacing.md, paddingVertical: 16, fontSize: 18, color: colors.white, textAlign: 'center', fontWeight: '700' },
  startBtn: { width: '100%', borderRadius: radius.lg, overflow: 'hidden', marginTop: 8 },
  startGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingVertical: 18 },
  startBtnText: { color: colors.white, fontSize: 18, fontWeight: '900' },
});
