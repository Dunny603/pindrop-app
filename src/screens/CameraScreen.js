import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, TextInput, ScrollView, Alert, Platform, KeyboardAvoidingView } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, radius } from '../theme';
import { addGame, getUser } from '../data/store';

export default function CameraScreen({ navigation }) {
  const [photo, setPhoto] = useState(null);
  const [friendName, setFriendName] = useState('');
  const [hint, setHint] = useState('');
  const [actualPlace, setActualPlace] = useState('');
  const [loading, setLoading] = useState(false);

  async function takePhoto() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Camera permission needed'); return; }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.3, base64: true });
    if (!result.canceled) {
      const asset = result.assets[0];
      setPhoto(asset.base64 ? `data:image/jpeg;base64,${asset.base64}` : asset.uri);
    }
  }

  async function pickPhoto() {
    const result = await ImagePicker.launchImageLibraryAsync({ quality: 0.3, base64: true });
    if (!result.canceled) {
      const asset = result.assets[0];
      setPhoto(asset.base64 ? `data:image/jpeg;base64,${asset.base64}` : asset.uri);
    }
  }

  async function sendChallenge() {
    if (!photo) { Alert.alert('Take a photo first!'); return; }
    if (!friendName.trim()) { Alert.alert('Who are you challenging?'); return; }
    setLoading(true);
    const user = await getUser();
    const game = {
      id: 'g_' + Date.now(),
      photo,
      hint: hint.trim(),
      actualPlace: actualPlace.trim(),
      challengerName: user?.name || 'A friend',
      friendName: friendName.trim(),
      status: 'pending',
      createdAt: Date.now(),
    };
    // Don't store photo in AsyncStorage (too large) — pass directly in navigation
    await addGame({ ...game, photo: null });
    setLoading(false);
    navigation.replace('ShareGame', { game });
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={0}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={24} color={colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Drop Your Location</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {photo ? (
          <View style={styles.photoWrap}>
            <Image source={{ uri: photo }} style={styles.photo} />
            <TouchableOpacity style={styles.retakeBtn} onPress={() => setPhoto(null)}>
              <Ionicons name="refresh" size={16} color={colors.white} />
              <Text style={styles.retakeBtnText}>Retake</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.photoPlaceholder}>
            <Ionicons name="camera" size={44} color={colors.textMuted} />
            <Text style={styles.photoPlaceholderText}>Take a photo of where you are</Text>
            <View style={styles.photoButtons}>
              <TouchableOpacity style={styles.photoBtn} onPress={takePhoto}>
                <Ionicons name="camera-outline" size={18} color={colors.white} />
                <Text style={styles.photoBtnText}>Camera</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.photoBtn, { backgroundColor: colors.surface }]} onPress={pickPhoto}>
                <Ionicons name="images-outline" size={18} color={colors.primary} />
                <Text style={[styles.photoBtnText, { color: colors.primary }]}>Library</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Where are you */}
        <View style={styles.answerCard}>
          <View style={styles.answerCardHeader}>
            <Ionicons name="lock-closed" size={13} color={colors.primary} />
            <Text style={styles.answerCardLabel}>WHERE ARE YOU? — revealed after they guess</Text>
          </View>
          <TextInput
            style={styles.answerInput}
            value={actualPlace}
            onChangeText={setActualPlace}
            placeholder="e.g. The Office Lounge, Dover NH"
            placeholderTextColor={colors.textMuted}
          />
        </View>

        {/* Challenge name */}
        <Text style={styles.fieldLabel}>CHALLENGING</Text>
        <View style={styles.inputRow}>
          <Ionicons name="person-outline" size={18} color={colors.textMuted} />
          <TextInput
            style={styles.input}
            value={friendName}
            onChangeText={setFriendName}
            placeholder="Friend's name"
            placeholderTextColor={colors.textMuted}
          />
        </View>

        {/* Hint */}
        <Text style={styles.fieldLabel}>HINT (optional)</Text>
        <View style={styles.inputRow}>
          <Ionicons name="bulb-outline" size={18} color={colors.textMuted} />
          <TextInput
            style={styles.input}
            value={hint}
            onChangeText={setHint}
            placeholder="Give a clue... or not 😈"
            placeholderTextColor={colors.textMuted}
          />
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.sendBtn, (!photo || !friendName.trim()) && { opacity: 0.4 }]}
          onPress={sendChallenge}
          disabled={!photo || !friendName.trim() || loading}
        >
          <LinearGradient colors={['#6C63FF', '#9B59B6']} style={styles.sendBtnGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
            <Ionicons name="paper-plane" size={18} color={colors.white} />
            <Text style={styles.sendBtnText}>{loading ? 'Creating...' : 'Send Challenge'}</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 60, paddingHorizontal: spacing.md, paddingBottom: spacing.md },
  headerTitle: { color: colors.white, fontSize: 17, fontWeight: '800' },
  scroll: { paddingHorizontal: spacing.md },
  photoWrap: { borderRadius: radius.xl, overflow: 'hidden', marginBottom: spacing.md, position: 'relative' },
  photo: { width: '100%', height: 260, borderRadius: radius.xl },
  retakeBtn: { position: 'absolute', top: 12, right: 12, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: radius.full, paddingHorizontal: 12, paddingVertical: 7 },
  retakeBtnText: { color: colors.white, fontSize: 12, fontWeight: '700' },
  photoPlaceholder: { backgroundColor: colors.card, borderRadius: radius.xl, borderWidth: 1, borderColor: colors.cardBorder, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', padding: 40, gap: 12, marginBottom: spacing.md },
  photoPlaceholderText: { color: colors.textSecondary, fontSize: 14, textAlign: 'center' },
  photoButtons: { flexDirection: 'row', gap: 12, marginTop: 4 },
  photoBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.primary, borderRadius: radius.md, paddingHorizontal: 18, paddingVertical: 10 },
  photoBtnText: { color: colors.white, fontSize: 13, fontWeight: '700' },
  answerCard: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1.5, borderColor: colors.primary, padding: spacing.md, marginBottom: spacing.md, gap: 10 },
  answerCardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  answerCardLabel: { color: colors.primary, fontSize: 10, fontWeight: '800', letterSpacing: 0.8, flex: 1 },
  answerInput: { color: colors.white, fontSize: 15, fontWeight: '600', paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: 'rgba(108,99,255,0.3)', minHeight: 36 },
  fieldLabel: { color: colors.textMuted, fontSize: 10, fontWeight: '800', letterSpacing: 1.2, marginBottom: 8, marginTop: 4 },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1, borderColor: colors.cardBorder, paddingHorizontal: spacing.md, paddingVertical: 13, marginBottom: spacing.md },
  input: { flex: 1, color: colors.textPrimary, fontSize: 15 },
  footer: { padding: spacing.md, paddingBottom: 36 },
  sendBtn: { borderRadius: radius.lg, overflow: 'hidden' },
  sendBtnGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingVertical: 16 },
  sendBtnText: { color: colors.white, fontSize: 16, fontWeight: '900' },
});
