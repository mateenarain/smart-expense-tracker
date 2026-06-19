import * as Network from 'expo-network';
import { markAllSynced } from '../database/db';

// All writes (addExpense/addIncome) already land in SQLite first, so the
// app is fully usable offline. This service only handles the "sync when
// available" half of requirement 8: it checks connectivity and, if a
// backend is configured, pushes pending rows up. Without a backend wired
// in, it simply flips the local `synced` flag so the UI can stop showing
// a "pending sync" badge once the device is back online.
export async function isOnline(): Promise<boolean> {
  const state = await Network.getNetworkStateAsync();
  return Boolean(state.isConnected && state.isInternetReachable);
}

export async function trySync(userId: number): Promise<{ synced: boolean }> {
  const online = await isOnline();
  if (!online) return { synced: false };

  // TODO: replace with real API/Firebase push of rows where synced = 0.
  await markAllSynced(userId);
  return { synced: true };
}
