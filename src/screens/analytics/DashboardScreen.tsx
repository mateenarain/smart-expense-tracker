import React, { useCallback, useState } from 'react';
import { Dimensions, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { LineChart, PieChart } from 'react-native-chart-kit';
import { useAuth } from '../../context/AuthContext';
import { getAnalyticsSummary } from '../../services/analyticsService';
import { getBudgetConsumption } from '../../services/budgetService';
import { AnalyticsSummary } from '../../types';
import { currentMonthKey, formatCurrency, monthLabel } from '../../utils/dateUtils';
import BudgetProgressBar from '../../components/BudgetProgressBar';
import { sendBudgetAlert } from '../../services/notificationService';

const screenWidth = Dimensions.get('window').width;
const CHART_COLORS = ['#0F766E', '#F59E0B', '#DC2626', '#3B82F6', '#8B5CF6', '#EC4899', '#10B981', '#64748B'];

export default function DashboardScreen() {
  const { session } = useAuth();
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [budgetPercent, setBudgetPercent] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!session) return;
    const month = currentMonthKey();
    const data = await getAnalyticsSummary(session.userId, month);
    setSummary(data);
    const consumption = await getBudgetConsumption(session.userId, month);
    setBudgetPercent(consumption.percentUsed);
    if (consumption.totalBudget > 0) {
      await sendBudgetAlert(consumption.percentUsed);
    }
  }, [session]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  if (!summary) {
    return <View style={styles.center}><Text>Loading...</Text></View>;
  }

  const pieData = summary.categoryBreakdown
    .filter((c) => c.total > 0)
    .map((c, i) => ({
      name: c.category,
      population: c.total,
      color: CHART_COLORS[i % CHART_COLORS.length],
      legendFontColor: '#334155',
      legendFontSize: 12,
    }));

  const trendLabels = summary.monthlyTrend.map((m) => monthLabel(m.month));

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <Text style={styles.greeting}>Hi, {session?.fullName.split(' ')[0]} 👋</Text>
      <Text style={styles.monthLabel}>{monthLabel(currentMonthKey())} Overview</Text>

      <View style={styles.cardsRow}>
        <View style={[styles.card, { backgroundColor: '#DCFCE7' }]}>
          <Text style={styles.cardLabel}>Income</Text>
          <Text style={[styles.cardValue, { color: '#16A34A' }]}>{formatCurrency(summary.totalIncome)}</Text>
        </View>
        <View style={[styles.card, { backgroundColor: '#FEE2E2' }]}>
          <Text style={styles.cardLabel}>Expenses</Text>
          <Text style={[styles.cardValue, { color: '#DC2626' }]}>{formatCurrency(summary.totalExpenses)}</Text>
        </View>
      </View>
      <View style={[styles.card, styles.fullCard, { backgroundColor: '#E0F2FE' }]}>
        <Text style={styles.cardLabel}>Savings</Text>
        <Text style={[styles.cardValue, { color: summary.savings >= 0 ? '#0369A1' : '#DC2626' }]}>
          {formatCurrency(summary.savings)}
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Monthly Budget</Text>
      <BudgetProgressBar label="Total Spending" spent={summary.totalExpenses} limit={summary.totalExpenses + Math.max(0, (100 - budgetPercent) * summary.totalExpenses / Math.max(budgetPercent, 1))} />

      {pieData.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Category-wise Spending</Text>
          <PieChart
            data={pieData}
            width={screenWidth - 32}
            height={200}
            chartConfig={{ color: () => '#000' }}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="8"
          />
        </>
      )}

      <Text style={styles.sectionTitle}>Monthly Spending Trends</Text>
      <LineChart
        data={{
          labels: trendLabels,
          datasets: [
            { data: summary.monthlyTrend.map((m) => m.expense), color: () => '#DC2626', strokeWidth: 2 },
            { data: summary.monthlyTrend.map((m) => m.income), color: () => '#16A34A', strokeWidth: 2 },
          ],
          legend: ['Expenses', 'Income'],
        }}
        width={screenWidth - 32}
        height={220}
        chartConfig={{
          backgroundColor: '#fff',
          backgroundGradientFrom: '#fff',
          backgroundGradientTo: '#fff',
          decimalPlaces: 0,
          color: () => '#0F766E',
          labelColor: () => '#64748B',
        }}
        bezier
        style={{ borderRadius: 12, marginBottom: 32 }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  greeting: { fontSize: 22, fontWeight: '800', color: '#0F172A' },
  monthLabel: { fontSize: 14, color: '#64748B', marginBottom: 16 },
  cardsRow: { flexDirection: 'row', gap: 12 },
  card: { flex: 1, borderRadius: 14, padding: 16, marginBottom: 12 },
  fullCard: { flex: undefined },
  cardLabel: { fontSize: 12, color: '#475569', fontWeight: '600' },
  cardValue: { fontSize: 20, fontWeight: '800', marginTop: 6 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#0F172A', marginTop: 18, marginBottom: 10 },
});
