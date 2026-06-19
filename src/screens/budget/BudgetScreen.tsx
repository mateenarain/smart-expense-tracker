import React, { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import {
  getBudgetConsumption,
  getCategoryBudgets,
  setCategoryBudget,
  setMonthlyBudget,
} from '../../services/budgetService';
import { ExpenseCategory } from '../../types';
import { currentMonthKey, monthLabel } from '../../utils/dateUtils';
import BudgetProgressBar from '../../components/BudgetProgressBar';

const CATEGORIES: ExpenseCategory[] = [
  'Food', 'Transport', 'Shopping', 'Bills & Utilities', 'Entertainment', 'Health', 'Education', 'Rent', 'Groceries', 'Other',
];

export default function BudgetScreen() {
  const { session } = useAuth();
  const month = currentMonthKey();
  const [totalBudgetInput, setTotalBudgetInput] = useState('');
  const [categoryInputs, setCategoryInputs] = useState<Record<string, string>>({});
  const [consumption, setConsumption] = useState<Awaited<ReturnType<typeof getBudgetConsumption>> | null>(null);

  const load = useCallback(async () => {
    if (!session) return;
    const data = await getBudgetConsumption(session.userId, month);
    setConsumption(data);
    if (data.totalBudget > 0) setTotalBudgetInput(String(data.totalBudget));

    const existing = await getCategoryBudgets(session.userId, month);
    const inputs: Record<string, string> = {};
    existing.forEach((c) => (inputs[c.category] = String(c.limitAmount)));
    setCategoryInputs(inputs);
  }, [session, month]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const saveTotalBudget = async () => {
    const amount = parseFloat(totalBudgetInput);
    if (!session || !amount || amount <= 0) {
      Alert.alert('Invalid Amount', 'Enter a valid monthly budget amount.');
      return;
    }
    await setMonthlyBudget(session.userId, month, amount);
    Alert.alert('Saved', 'Monthly budget updated.');
    load();
  };

  const saveCategoryBudget = async (category: ExpenseCategory) => {
    const amount = parseFloat(categoryInputs[category] ?? '');
    if (!session || !amount || amount <= 0) return;
    await setCategoryBudget(session.userId, month, category, amount);
    load();
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.sectionTitle}>{monthLabel(month)} Budget</Text>

      <Text style={styles.label}>Total Monthly Budget</Text>
      <View style={styles.row}>
        <TextInput
          style={[styles.input, { flex: 1 }]}
          keyboardType="decimal-pad"
          placeholder="e.g. 50000"
          value={totalBudgetInput}
          onChangeText={setTotalBudgetInput}
        />
        <TouchableOpacity style={styles.saveBtn} onPress={saveTotalBudget}>
          <Text style={styles.saveBtnText}>Save</Text>
        </TouchableOpacity>
      </View>

      {consumption && consumption.totalBudget > 0 && (
        <BudgetProgressBar label="Overall" spent={consumption.spent} limit={consumption.totalBudget} />
      )}

      <Text style={styles.sectionTitle}>Category Budgets</Text>
      {CATEGORIES.map((category) => {
        const stat = consumption?.categoryBreakdown.find((c) => c.category === category);
        return (
          <View key={category} style={styles.categoryBlock}>
            <Text style={styles.categoryName}>{category}</Text>
            <View style={styles.row}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                keyboardType="decimal-pad"
                placeholder="Set limit"
                value={categoryInputs[category] ?? ''}
                onChangeText={(text) => setCategoryInputs((prev) => ({ ...prev, [category]: text }))}
              />
              <TouchableOpacity style={styles.saveBtnSmall} onPress={() => saveCategoryBudget(category)}>
                <Text style={styles.saveBtnText}>Set</Text>
              </TouchableOpacity>
            </View>
            {stat && stat.limit > 0 && <BudgetProgressBar label="Used" spent={stat.spent} limit={stat.limit} />}
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 16 },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: '#0F172A', marginTop: 16, marginBottom: 10 },
  label: { fontSize: 13, fontWeight: '600', color: '#334155', marginBottom: 6 },
  row: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  input: { borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14 },
  saveBtn: { backgroundColor: '#0F766E', borderRadius: 10, paddingHorizontal: 18, paddingVertical: 11 },
  saveBtnSmall: { backgroundColor: '#0F766E', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10 },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  categoryBlock: { marginBottom: 18, paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  categoryName: { fontSize: 14, fontWeight: '700', color: '#0F172A', marginBottom: 8 },
});
