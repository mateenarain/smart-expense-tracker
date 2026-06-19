import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { formatCurrency } from '../utils/dateUtils';

interface Props {
  label: string;
  spent: number;
  limit: number;
}

export default function BudgetProgressBar({ label, spent, limit }: Props) {
  const percent = limit > 0 ? Math.min((spent / limit) * 100, 100) : 0;
  const isOver = spent > limit;

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label}</Text>
        <Text style={[styles.amounts, isOver && styles.overText]}>
          {formatCurrency(spent)} / {formatCurrency(limit)}
        </Text>
      </View>
      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            { width: `${percent}%`, backgroundColor: isOver ? '#DC2626' : percent > 80 ? '#F59E0B' : '#0F766E' },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 14 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  label: { fontSize: 13, fontWeight: '600', color: '#334155' },
  amounts: { fontSize: 12, color: '#64748B' },
  overText: { color: '#DC2626', fontWeight: '700' },
  track: { height: 8, borderRadius: 4, backgroundColor: '#E2E8F0', overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4 },
});
