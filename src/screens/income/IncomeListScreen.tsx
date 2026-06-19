import React, { useCallback, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { deleteIncome, getIncomes } from '../../services/incomeService';
import { Income } from '../../types';
import TransactionItem from '../../components/TransactionItem';

export default function IncomeListScreen({ navigation }: any) {
  const { session } = useAuth();
  const [incomes, setIncomes] = useState<Income[]>([]);

  const load = useCallback(async () => {
    if (!session) return;
    setIncomes(await getIncomes(session.userId));
  }, [session]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const handleDelete = (id: number) => {
    Alert.alert('Delete Income', 'Are you sure you want to delete this income entry?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteIncome(id);
          load();
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={incomes}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <TransactionItem
            title={item.category}
            subtitle={item.source || 'Income'}
            amount={item.amount}
            date={item.date}
            isExpense={false}
            onPress={() => navigation.navigate('AddIncome', { income: item })}
            onLongPress={() => handleDelete(item.id)}
          />
        )}
        ListEmptyComponent={<Text style={styles.empty}>No income recorded yet. Tap + to add one.</Text>}
      />
      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('AddIncome')}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  empty: { textAlign: 'center', color: '#94A3B8', marginTop: 40 },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#16A34A',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
  },
  fabText: { color: '#fff', fontSize: 28, fontWeight: '300', marginTop: -2 },
});
