import { useEffect, useState } from 'react';
import type { Transaction } from '../../logic/types';
import {
    processCashTransactions,
    sortCategoriesBySpend,
    withMonthTotals,
    buildCategoryPieData,
    type ExpenseRecord,
    type CashMovementRecord,
    type CashBalancePoint,
    type MonthlyExpenseChartData,
} from '../../logic/cash';
import { formatEuro } from '../../logic/format';
import { t } from '../../i18n/config';
import { chartTheme } from '../../theme/cssVars';
import MonthlySpendingChart from './MonthlySpendingChart';
import ExpenseCategoryPie from './ExpenseCategoryPie';
import ExpenseHistoryTable from './ExpenseHistoryTable';
import CashBalanceChart from './CashBalanceChart';
import CashMovementsTable from './CashMovementsTable';
import './CashAnalysis.css';

interface Props {
    transactions: Transaction[];
}

export default function CashAnalysis({ transactions }: Props) {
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

    if (isLoading) {
        return <div className="cash-container"><p>{t('cash_loading')}</p></div>;
    }

    if (expenses.length === 0 && cashMovements.length === 0) {
        return <div className="cash-container"><p>{t('cash_no_data')}</p></div>;
    }

    const { categoryTotals, sortedCategories } = sortCategoriesBySpend(expenses, uniqueCategories);
    const chartDataWithTotals = withMonthTotals(chartData, sortedCategories);
    const getCategoryColor = (category: string) =>
        expenses.find(e => e.category === category)?.color || chartTheme.fallback();
    const pieData = buildCategoryPieData(sortedCategories, categoryTotals, getCategoryColor);
    const totalTracked = expenses.reduce((sum, e) => sum + e.amount, 0);

    return (
        <div className="cash-container">
            <header className="cash-header">
                <h2>{t('expense_analysis')}</h2>
                <div className="cash-stats">
                    <div className={currentCashBalance >= 0 ? 'stat positive' : 'stat negative'}>
                        <span>{t('cash_balance')}</span>
                        <strong>{formatEuro(currentCashBalance)}</strong>
                    </div>
                    <div className="stat spending">
                        <span>{t('total_tracked')}</span>
                        <strong>{formatEuro(totalTracked)}</strong>
                    </div>
                </div>
            </header>

            <div className="chart-section cash-balance-section">
                <h3>{t('cash_balance_history')}</h3>
                <CashBalanceChart data={cashBalanceData} />
            </div>

            {expenses.length > 0 && (
                <>
                    <MonthlySpendingChart
                        data={chartDataWithTotals}
                        sortedCategories={sortedCategories}
                        getCategoryColor={getCategoryColor}
                    />

                    <ExpenseCategoryPie data={pieData} />

                    <ExpenseHistoryTable expenses={expenses} />
                </>
            )}

            {cashMovements.length > 0 && (
                <CashMovementsTable movements={cashMovements} />
            )}
        </div>
    );
}
