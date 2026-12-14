import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '../context/AuthContext';
import { IpercProvider } from '../context/IpercContext';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <IpercProvider>
          <StatusBar style="light" />
          <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="welcome" options={{ animation: 'fade' }} />
            <Stack.Screen name="login" options={{ animation: 'fade' }} />
            <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
            <Stack.Screen name="matrix/[id]" />
            <Stack.Screen name="new-area" options={{ presentation: 'modal' }} />
            <Stack.Screen name="evaluate" />
            <Stack.Screen name="catalog" />
            <Stack.Screen name="rm050" />
            <Stack.Screen name="export" />
          </Stack>
        </IpercProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
