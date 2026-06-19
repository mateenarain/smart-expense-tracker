import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { formatCurrency, formatDateLabel } from '../utils/dateUtils';

interface Props {
  title: string;
  subtitle: string;
  amount: number;
  date: string;
  isExpense: boolean;
  onPress?: () => void;
  onLongPress?: () => void;
}

export default function TransactionItem({ title, subtitle, amount, date, isExpense, onPress, onLongPress }: Props) {
  return (
    <TouchableOpacity style={styles.row} onPress={onPress} onLongPress={onLongPress} activeOpacity={0.7}>
      <View style={[styles.iconDot, { backgroundColor: isExpense ? '#FEE2E2' : '#DCFCE7' }]}>
        <Text style={{ color: isExpense ? '#DC2626' : '#16A34A', fontWeight: '700' }}>
          {isExpense ? '-' : '+'}
        </Text>
      </View>
      <View style={styles.details}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle} · {formatDateLabel(date)}</Text>
      </View>
      <Text style={[styles.amount, { color: isExpense ? '#DC2626' : '#16A34A' }]}>
        {isExpense ? '-' : '+'}{formatCurrency(amount)}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  iconDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  details: { flex: 1 },
  title: { fontSize: 15, fontWeight: '600', color: '#0F172A' },
  subtitle: { fontSize: 12, color: '#64748B', marginTop: 2 },
  amount: { fontSize: 14, fontWeight: '700' },
});
