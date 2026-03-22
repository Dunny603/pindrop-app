import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, radius } from '../theme';

function scoreLabel(score) {
  if (score >= 4000) return { label: '🎯 PERFECT!', color: '#FFD700' };
  if (score >= 3000) return { label: '🔥 Excellent!', color: '#FF6B6B' };
  if (score >= 2000) return { label: '💪 Great guess!', color: '#6C63FF' };
  if (score >= 1000) return { label: '👍 Not bad!', color: '#2ECC71' };
  return { label: '😅 Keep practicing', color: '#999' };
}

function ResultMap({ game }) {
  if (!game.location || !game.guessLocation) return null;

  const mapHtml = `<!DOCTYPE html><html><head>
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>html,body,#map{height:100%;margin:0;}</style>
  </head><body><div id="map"></div>
  <script>
    var actual = [${game.location.lat},${game.location.lng}];
    var guess = [${game.guessLocation.lat},${game.guessLocation.lng}];
    var midLat = (actual[0]+guess[0])/2;
    var midLng = (actual[1]+guess[1])/2;
    var map = L.map('map',{zoomControl:false,attributionControl:false}).setView([midLat,midLng],4);
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',{subdomains:'abcd'}).addTo(map);
    var actualIcon = L.divIcon({html:'<div style="font-size:28px;transform:translate(-10px,-28px)">🔴</div>',className:'',iconSize:[0,0]});
    var guessIcon = L.divIcon({html:'<div style="font-size:28px;transform:translate(-10px,-28px)">📍</div>',className:'',iconSize:[0,0]});
    L.marker(actual,{icon:actualIcon}).addTo(map).bindPopup('Actual');
    L.marker(guess,{icon:guessIcon}).addTo(map).bindPopup('Your guess');
    L.polyline([actual,guess],{color:'rgba(108,99,255,0.7)',weight:2,dashArray:'6,4'}).addTo(map);
    var bounds = L.latLngBounds([actual,guess]);
    map.fitBounds(bounds,{padding:[40,40]});
  </script></body></html>`;

  if (Platform.OS === 'web') {
    return <iframe srcDoc={mapHtml} style={{ width: '100%', height: 200, border: 'none' }} />;
  }
  return null;
}

export default function ResultsScreen({ route, navigation }) {
  const { game } = route.params;
  const { label, color } = scoreLabel(game.score || 0);
  const distText = game.distanceKm
    ? game.distanceKm < 1 ? `${Math.round(game.distanceKm * 1000)}m away` : `${game.distanceKm.toFixed(1)}km away`
    : null;

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#1A1A2E','#0A0A0F']} style={styles.hero}>
        <TouchableOpacity onPress={() => navigation.navigate('Home')} style={styles.doneBtn}>
          <Text style={styles.doneBtnText}>Done</Text>
        </TouchableOpacity>
        <Text style={[styles.scoreLabel, { color }]}>{label}</Text>
        <Text style={styles.scoreNum}>{(game.score || 0).toLocaleString()}</Text>
        <Text style={styles.scoreUnit}>points</Text>
        {game.actualPlace && (
          <View style={styles.distanceBadge}>
            <Ionicons name="location" size={14} color={colors.accent} />
            <Text style={[styles.distanceText, { color: colors.accent }]}>📍 {game.actualPlace}</Text>
          </View>
        )}
        {game.guessText && (
          <View style={[styles.distanceBadge, { backgroundColor: colors.primaryLight }]}>
            <Text style={[styles.distanceText, { color: colors.primary }]}>Your guess: "{game.guessText}"</Text>
          </View>
        )}
  {distText && (
          <View style={styles.distanceBadge}>
            <Ionicons name="navigate" size={14} color={colors.textMuted} />
            <Text style={styles.distanceText}>{distText}</Text>
          </View>
        )}
      </LinearGradient>

      {game.photo && <Image source={{ uri: game.photo }} style={styles.photo} />}

      <ResultMap game={game} />

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <Text>🔴</Text>
          <Text style={styles.legendText}>Actual location</Text>
        </View>
        <View style={styles.legendItem}>
          <Text>📍</Text>
          <Text style={styles.legendText}>Your guess</Text>
        </View>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.playAgainBtn} onPress={() => navigation.navigate('Camera')}>
          <LinearGradient colors={['#6C63FF','#9B59B6']} style={styles.playAgainGradient} start={{x:0,y:0}} end={{x:1,y:0}}>
            <Ionicons name="camera" size={18} color={colors.white} />
            <Text style={styles.playAgainText}>Drop a New Location</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  hero: { paddingTop: 60, paddingBottom: 20, alignItems: 'center', gap: 4 },
  doneBtn: { position: 'absolute', top: 60, right: 20 },
  doneBtnText: { color: colors.textSecondary, fontSize: 15 },
  scoreLabel: { fontSize: 20, fontWeight: '900' },
  scoreNum: { fontSize: 60, fontWeight: '900', color: colors.white, letterSpacing: -2 },
  scoreUnit: { color: colors.textMuted, fontSize: 13, fontWeight: '700', marginTop: -6 },
  distanceBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.surface, borderRadius: radius.full, paddingHorizontal: 14, paddingVertical: 6, marginTop: 6 },
  distanceText: { color: colors.textSecondary, fontSize: 13 },
  photo: { width: '100%', height: 140, opacity: 0.7 },
  legend: { flexDirection: 'row', justifyContent: 'center', gap: 24, padding: 10, backgroundColor: colors.card },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendText: { color: colors.textSecondary, fontSize: 12 },
  footer: { padding: spacing.md, paddingBottom: 36 },
  playAgainBtn: { borderRadius: radius.lg, overflow: 'hidden' },
  playAgainGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingVertical: 16 },
  playAgainText: { color: colors.white, fontSize: 16, fontWeight: '900' },
});
