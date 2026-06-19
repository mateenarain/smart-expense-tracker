import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { isOnline, trySync } from '../../services/syncService';
import { requestNotificationPermissions, scheduleDailyReminder, setupNotificationChannel } from '../../services/notificationService';

export default function SettingsScreen() {
  const { session, logout } = useAuth();
  const [online, setOnline] = useState(false);
  const [remindersOn, setRemindersOn] = useState(false);

  useEffect(() => {
    isOnline().then(setOnline);
    setupNotificationChannel();
  }, []);

  const handleSync = async () => {
    if (!session) return;
    const result = await trySync(session.userId);
    Alert.alert(result.synced ? 'Synced' : 'Offline', result.synced ? 'All data is up to date.' : 'No internet connection. Data stays saved locally and will sync automatically once you are back online.');
  };

  const toggleReminders = async (value: boolean) => {
    setRemindersOn(value);
    if (value) {
      const granted = await requestNotificationPermissions();
      if (!granted) {
        Alert.alert('Permission needed', 'Enable notifications in system settings to receive reminders.');
        setRemindersOn(false);
        return;
      }
      await scheduleDailyReminder(20, 0);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.profileCard}>
        <Text style={styles.name}>{session?.fullName}</Text>
        <Text style={styles.email}>{session?.email}</Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.rowLabel}>Connection status</Text>
        <Text style={[styles.status, { color: online ? '#16A34A' : '#DC2626' }]}>{online ? 'Online' : 'Offline'}</Text>
      </View>

      <TouchableOpacity style={styles.actionBtn} onPress={handleSync}>
        <Text style={styles.actionBtnText}>Sync Now</Text>
      </TouchableOpacity>

      <View style={styles.row}>
        <Text style={styles.rowLabel}>Daily expense reminder (8 PM)</Text>
        <Switch value={remindersOn} onValueChange={toggleReminders} />
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
        <Text style={styles.logoutText}>Log Out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 16 },
  profileCard: { backgroundColor: '#F0FDFA', borderRadius: 14, padding: 18, marginBottom: 20 },
  name: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  email: { fontSize: 13, color: '#64748B', marginTop: 4 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  rowLabel: { fontSize: 14, color: '#334155', fontWeight: '600' },
  status: { fontSize: 13, fontWeight: '700' },
  actionBtn: { backgroundColor: '#0F766E', borderRadius: 10, paddingVertical: 12, alignItems: 'center', marginVertical: 14 },
  actionBtnText: { color: '#fff', fontWeight: '700' },
  logoutBtn: { borderWidth: 1, borderColor: '#DC2626', borderRadius: 10, paddingVertical: 12, alignItems: 'center', marginTop: 30 },
  logoutText: { color: '#DC2626', fontWeight: '700' },
});
