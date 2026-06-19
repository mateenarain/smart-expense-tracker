import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text } from 'react-native';

import DashboardScreen from '../screens/analytics/DashboardScreen';
import ExpenseListScreen from '../screens/expenses/ExpenseListScreen';
import AddExpenseScreen from '../screens/expenses/AddExpenseScreen';
import IncomeListScreen from '../screens/income/IncomeListScreen';
import AddIncomeScreen from '../screens/income/AddIncomeScreen';
import BudgetScreen from '../screens/budget/BudgetScreen';
import SettingsScreen from '../screens/settings/SettingsScreen';

const Tab = createBottomTabNavigator();
const ExpenseStack = createNativeStackNavigator();
const IncomeStack = createNativeStackNavigator();

function ExpenseStackNavigator() {
  return (
    <ExpenseStack.Navigator>
      <ExpenseStack.Screen name="ExpenseList" component={ExpenseListScreen} options={{ title: 'Expenses' }} />
      <ExpenseStack.Screen name="AddExpense" component={AddExpenseScreen} options={{ title: 'Add Expense' }} />
    </ExpenseStack.Navigator>
  );
}

function IncomeStackNavigator() {
  return (
    <IncomeStack.Navigator>
      <IncomeStack.Screen name="IncomeList" component={IncomeListScreen} options={{ title: 'Income' }} />
      <IncomeStack.Screen name="AddIncome" component={AddIncomeScreen} options={{ title: 'Add Income' }} />
    </IncomeStack.Navigator>
  );
}

const ICONS: Record<string, string> = {
  Dashboard: '📊',
  Expenses: '💸',
  Income: '💰',
  Budget: '🎯',
  Settings: '⚙️',
};

export default function AppNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: '#0F766E',
        tabBarIcon: () => <Text style={{ fontSize: 18 }}>{ICONS[route.name]}</Text>,
        headerShown: route.name !== 'Expenses' && route.name !== 'Income',
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Expenses" component={ExpenseStackNavigator} />
      <Tab.Screen name="Income" component={IncomeStackNavigator} />
      <Tab.Screen name="Budget" component={BudgetScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}
