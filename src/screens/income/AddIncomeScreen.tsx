import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { addIncome, updateIncome } from '../../services/incomeService';
import { IncomeCategory } from '../../types';
import { todayKey } from '../../utils/dateUtils';

const CATEGORIES: IncomeCategory[] = ['Salary', 'Freelance', 'Business', 'Investment', 'Gift', 'Other'];

export default function AddIncomeScreen({ navigation, route }: any) {
  const { session } = useAuth();
  const existing = route?.params?.income;
  const [amount, setAmount] = useState(existing ? String(existing.amount) : '');
  const [category, setCategory] = useState<IncomeCategory>(existing?.category ?? 'Salary');
  const [date, setDate] = useState(existing?.date ?? todayKey());
  const [source, setSource] = useState(existing?.source ?? '');

  const handleSave = async () => {
    const parsedAmount = parseFloat(amount);
    if (!parsedAmount || parsedAmount <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount greater than 0.');
      return;
    }
    if (!session) return;

    const payload = { amount: parsedAmount, category, date, source };
    if (existing) {
      await updateIncome(existing.id, payload as any);
    } else {
      await addIncome(session.userId, payload as any);
    }
    navigation.goBack();
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.label}>Amount</Text>
      <TextInput style={styles.input} keyboardType="decimal-pad" placeholder="0.00" value={amount} onChangeText={setAmount} />

      <Text style={styles.label}>Category</Text>
      <View style={styles.wrapRow}>
        {CATEGORIES.map((c) => (
          <TouchableOpacity key={c} style={[styles.chip, category === c && styles.chipActive]} onPress={() => setCategory(c)}>
            <Text style={[styles.chipText, category === c && styles.chipTextActive]}>{c}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Date (YYYY-MM-DD)</Text>
      <TextInput style={styles.input} value={date} onChangeText={setDate} placeholder="2026-06-19" />

      <Text style={styles.label}>Source / Note</Text>
      <TextInput style={styles.input} placeholder="e.g. June salary" value={source} onChangeText={setSource} />

      <TouchableOpacity style={styles.button} onPress={handleSave}>
        <Text style={styles.buttonText}>{existing ? 'Update Income' : 'Save Income'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 16 },
  label: { fontSize: 13, fontWeight: '700', color: '#334155', marginTop: 14, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15 },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, backgroundColor: '#F1F5F9' },
  chipActive: { backgroundColor: '#16A34A' },
  chipText: { fontSize: 12, color: '#475569', fontWeight: '600' },
  chipTextActive: { color: '#fff' },
  button: { backgroundColor: '#16A34A', borderRadius: 10, paddingVertical: 14, alignItems: 'center', marginTop: 28, marginBottom: 40 },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
