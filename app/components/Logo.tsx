import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../constants/theme';

export default function Logo({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizes = {
    sm: { box: 28, font: 13, text: 16 },
    md: { box: 36, font: 16, text: 19 },
    lg: { box: 48, font: 22, text: 26 },
  };
  const s = sizes[size];
  return (
    <View style={styles.row}>
      <View style={[styles.box, { width: s.box, height: s.box, borderRadius: s.box / 4 }]}>
        <Text style={[styles.boxText, { fontSize: s.font }]}>DB</Text>
      </View>
      <Text style={[styles.brand, { fontSize: s.text }]}>
        Dhanda<Text style={{ color: colors.primary }}>Buzz</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  box: {
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  boxText: { color: '#04140C', fontWeight: '900', letterSpacing: -0.5 },
  brand: { color: colors.text, fontWeight: '800', letterSpacing: -0.3 },
});
