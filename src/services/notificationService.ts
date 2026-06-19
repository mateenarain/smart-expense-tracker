import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function requestNotificationPermissions(): Promise<boolean> {
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

// Fires immediately when a budget threshold (default 90%) is crossed.
export async function sendBudgetAlert(percentUsed: number, category?: string) {
  if (percentUsed < 90) return;
  const title = percentUsed >= 100 ? 'Budget Exceeded' : 'Budget Limit Approaching';
  const body = category
    ? `You've used ${percentUsed.toFixed(0)}% of your "${category}" budget this month.`
    : `You've used ${percentUsed.toFixed(0)}% of your total monthly budget.`;

  await Notifications.scheduleNotificationAsync({
    content: { title, body },
    trigger: null, // fire immediately
  });
}

// Schedules a recurring local reminder so users log expenses daily even offline.
export async function scheduleDailyReminder(hour = 20, minute = 0) {
  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Daily Expense Reminder',
      body: "Don't forget to log today's expenses in Smart Expense Tracker.",
    },
    trigger: {
      hour,
      minute,
      repeats: true,
      channelId: Platform.OS === 'android' ? 'daily-reminders' : undefined,
    },
  });
}

export async function setupNotificationChannel() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('daily-reminders', {
      name: 'Daily Reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
}
