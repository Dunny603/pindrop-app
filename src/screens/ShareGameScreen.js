import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Share, Image, Alert, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, radius } from '../theme';
import { resizeImage } from '../data/imageUtils';
import { createGame } from '../data/api';

const APP_URL = 'https://ours-vision-discounted-stewart.trycloudflare.com';

export default function ShareGameScreen({ route, navigation }) {
  const { game } = route.params;
  const [uploading, setUploading] = useState(true);
  const [gameId, setGameId] = useState(null);
  const [uploadError, setUploadError] = useState(false);

  useEffect(() => {
    uploadGame();
  }, []);

  async function uploadGame() {
    try {
      // Compress photo down to ~50KB so it fits through any connection
      let photo = null;
      if (game.photo) {
        photo = await resizeImage(game.photo, 300, 0.25);
      }
      const result = await createGame({ ...game, photo });
      if (result?.id) {
        setGameId(result.id);
      } else {
        setUploadError(true);
      }
    } catch(e) {
      // Retry without photo
      try {
        const result = await createGame({ ...game, photo: null });
        if (result?.id) { setGameId(result.id); setUploading(false); return; }
      } catch(e2) {}
      setUploadError(true);
    }
    setUploading(false);
  }

  const gameLink = gameId ? `${APP_URL}?game=${gameId}` : null;

  async function shareChallenge() {
    if (!gameLink) return;
    const message = `${game.challengerName} challenged you on PinDrop! 📍\n${game.hint ? `Hint: ${game.hint}` : 'No hints 😈'}\n\nTap to guess 👇\n${gameLink}`;
    await Share.share({ message, url: gameLink });
  }

  function copyLink() {
    if (!gameLink) return;
    if (Platform.OS === 'web') {
      navigator.clipboard?.writeText(gameLink).then(() => Alert.alert('Copied!'));
    }
  }

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#1A1A2E', '#0A0A0F']} style={styles.hero}>
        {uploading ? (
          <>
            <Ionicons name="cloud-upload-outline" size={56} color={colors.primary} />
            <Text style={styles.title}>Uploading...</Text>
            <Text style={styles.sub}>Getting your challenge ready</Text>
          </>
        ) : uploadError ? (
          <>
            <Ionicons name="wifi-outline" size={56} color={colors.red} />
            <Text style={styles.title}>Upload Failed</Text>
            <Text style={styles.sub}>Check your connection and try again</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={() => { setUploading(true); setUploadError(false); uploadGame(); }}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Ionicons name="checkmark-circle" size={64} color="#2ECC71" />
            <Text style={styles.title}>Challenge Ready!</Text>
            <Text style={styles.sub}>Send this link to {game.friendName}</Text>
          </>
        )}
      </LinearGradient>

      {game.photo && <Image source={{ uri: game.photo }} style={styles.preview} />}

      {!uploading && !uploadError && gameLink && (
        <View style={styles.content}>
          <TouchableOpacity style={styles.linkBox} onPress={copyLink}>
            <Ionicons name="link" size={16} color={colors.primary} />
            <Text style={styles.linkText} numberOfLines={1}>{gameLink}</Text>
            <View style={styles.copyBadge}><Text style={styles.copyText}>Copy</Text></View>
          </TouchableOpacity>

          <TouchableOpacity onPress={shareChallenge}>
            <LinearGradient colors={['#6C63FF','#9B59B6']} style={styles.shareBtn} start={{x:0,y:0}} end={{x:1,y:0}}>
              <Ionicons name="share-social" size={20} color={colors.white} />
              <Text style={styles.shareBtnText}>Share with {game.friendName}</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={styles.homeBtn} onPress={() => navigation.navigate('Home')}>
            <Text style={styles.homeBtnText}>Back to Home</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  hero: { paddingTop: 80, paddingBottom: 30, alignItems: 'center', gap: 10 },
  title: { color: colors.white, fontSize: 26, fontWeight: '900' },
  sub: { color: colors.textSecondary, fontSize: 14 },
  retryBtn: { marginTop: 10, backgroundColor: colors.primary, borderRadius: radius.md, paddingHorizontal: 28, paddingVertical: 12 },
  retryText: { color: colors.white, fontWeight: '800' },
  preview: { width: '100%', height: 140, opacity: 0.5 },
  content: { flex: 1, padding: spacing.md, gap: 14 },
  linkBox: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1, borderColor: colors.cardBorder, padding: 14 },
  linkText: { flex: 1, color: colors.textSecondary, fontSize: 12 },
  copyBadge: { backgroundColor: colors.surface, borderRadius: 6, paddingHorizontal: 10, paddingVertical: 4 },
  copyText: { color: colors.primary, fontSize: 11, fontWeight: '800' },
  shareBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, borderRadius: radius.lg, paddingVertical: 16 },
  shareBtnText: { color: colors.white, fontSize: 16, fontWeight: '900' },
  homeBtn: { alignItems: 'center', paddingVertical: 12 },
  homeBtnText: { color: colors.textMuted, fontSize: 14 },
});
