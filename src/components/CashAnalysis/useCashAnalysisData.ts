import { useEffect, useState } from 'react';
import type { Transaction } from '../../logic/types';
import {
    processCashTransactions,
    type ExpenseRecord,
    type CashMovementRecord,
    type CashBalancePoint,
    type MonthlyExpenseChartData,
} from '../../logic/cash';

export function useCashAnalysisData(transactions: Transaction[]) {
    const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
    const [cashMovements, setCashMovements] = useState<CashMovementRecord[]>([]);
    const [cashBalanceData, setCashBalanceData] = useState<CashBalancePoint[]>([]);
    const [currentCashBalance, setCurrentCashBalance] = useState(0);
    const [chartData, setChartData] = useState<MonthlyExpenseChartData[]>([]);
    const [uniqueCategories, setUniqueCategories] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;

        async function loadData() {
            setIsLoading(true);
            const data = await processCashTransactions(transactions);
            if (isMounted) {
                setExpenses(data.expenses);
                setCashMovements(data.cashMovements);
                setCashBalanceData(data.cashBalanceData);
                setCurrentCashBalance(data.currentCashBalance);
                setChartData(data.chartData);
                setUniqueCategories(data.uniqueCategories);
                setIsLoading(false);
            }
        }

        loadData();
        return () => { isMounted = false; };
    }, [transactions]);

    return {
        expenses,
        cashMovements,
        cashBalanceData,
        currentCashBalance,
        chartData,
        uniqueCategories,
        isLoading,
    };
}
