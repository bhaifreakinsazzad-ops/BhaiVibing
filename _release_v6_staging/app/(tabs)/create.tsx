import React, { useEffect } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { colors } from '../constants/theme';

export default function CreateTab() {
  useEffect(() => {
    router.replace('/ai-hub' as any);
  }, []);
  return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
}
