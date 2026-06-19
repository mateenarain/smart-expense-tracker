import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { addExpense, updateExpense } from '../../services/expenseService';
import { ExpenseCategory, PaymentMethod } from '../../types';
import { getBudgetConsumption } from '../../services/budgetService';
import { sendBudgetAlert } from '../../services/notificationService';
import { currentMonthKey, todayKey } from '../../utils/dateUtils';

const CATEGORIES: ExpenseCategory[] = [
  'Food', 'Transport', 'Shopping', 'Bills & Utilities', 'Entertainment', 'Health', 'Education', 'Rent', 'Groceries', 'Other',
];
const PAYMENT_METHODS: PaymentMethod[] = ['Cash', 'Card', 'Bank Transfer', 'Mobile Wallet', 'Other'];

export default function AddExpenseScreen({ navigation, route }: any) {
  const { session } = useAuth();
  const existing = route?.params?.expense;
  const [amount, setAmount] = useState(existing ? String(existing.amount) : '');
  const [category, setCategory] = useState<ExpenseCategory>(existing?.category ?? 'Food');
  const [date, setDate] = useState(existing?.date ?? todayKey());
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(existing?.paymentMethod ?? 'Cash');
  const [description, setDescription] = useState(existing?.description ?? '');

  const handleSave = async () => {
    const parsedAmount = parseFloat(amount);
    if (!parsedAmount || parsedAmount <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount greater than 0.');
      return;
    }
    if (!session) return;

    const payload = { amount: parsedAmount, category, date, paymentMethod, description };

    if (existing) {
      await updateExpense(existing.id, payload as any);
    } else {
      await addExpense(session.userId, payload as any);
    }

    const consumption = await getBudgetConsumption(session.userId, currentMonthKey());
    if (consumption.totalBudget > 0) {
      await sendBudgetAlert(consumption.percentUsed);
    }
    const categoryStat = consumption.categoryBreakdown.find((c) => c.category === category);
    if (categoryStat) {
      await sendBudgetAlert(categoryStat.percentUsed, category);
    }

    navigation.goBack();
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.label}>Amount</Text>
      <TextInput
        style={styles.input}
        keyboardType="decimal-pad"
        placeholder="0.00"
        value={amount}
        onChangeText={setAmount}
      />

      <Text style={styles.label}>Category</Text>
      <View style={styles.wrapRow}>
        {CATEGORIES.map((c) => (
          <TouchableOpacity
            key={c}
            style={[styles.chip, category === c && styles.chipActive]}
            onPress={() => setCategory(c)}
          >
            <Text style={[styles.chipText, category === c && styles.chipTextActive]}>{c}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Date (YYYY-MM-DD)</Text>
      <TextInput style={styles.input} value={date} onChangeText={setDate} placeholder="2026-06-19" />

      <Text style={styles.label}>Payment Method</Text>
      <View style={styles.wrapRow}>
        {PAYMENT_METHODS.map((p) => (
          <TouchableOpacity
            key={p}
            style={[styles.chip, paymentMethod === p && styles.chipActive]}
            onPress={() => setPaymentMethod(p)}
          >
            <Text style={[styles.chipText, paymentMethod === p && styles.chipTextActive]}>{p}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Description</Text>
      <TextInput
        style={[styles.input, { height: 80 }]}
        multiline
        placeholder="Optional note..."
        value={description}
        onChangeText={setDescription}
      />

      <TouchableOpacity style={styles.button} onPress={handleSave}>
        <Text style={styles.buttonText}>{existing ? 'Update Expense' : 'Save Expense'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 16 },
  label: { fontSize: 13, fontWeight: '700', color: '#334155', marginTop: 14, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, backgroundColor: '#F1F5F9' },
  chipActive: { backgroundColor: '#0F766E' },
  chipText: { fontSize: 12, color: '#475569', fontWeight: '600' },
  chipTextActive: { color: '#fff' },
  button: { backgroundColor: '#0F766E', borderRadius: 10, paddingVertical: 14, alignItems: 'center', marginTop: 28, marginBottom: 40 },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
