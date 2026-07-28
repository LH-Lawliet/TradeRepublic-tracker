import {
    sortCategoriesBySpend,
    withMonthTotals,
    buildCategoryPieData,
} from '../../logic/cash';
import { formatEuro } from '../../logic/format';
import { t } from '../../i18n/config';
import { chartTheme } from '../../theme/cssVars';
import MonthlySpendingChart from './MonthlySpendingChart';
import ExpenseCategoryPie from './ExpenseCategoryPie';
import ExpenseHistoryTable from './ExpenseHistoryTable';
import CashBalanceChart from './CashBalanceChart';
import CashMovementsTable from './CashMovementsTable';
import CashAnalysisHeader from './CashAnalysisHeader';
import { useCashAnalysisData } from './useCashAnalysisData';
import './CashAnalysis.css';

import type { Transaction } from '../../logic/types';

export default function CashAnalysis({ transactions }: Props) {
    const {
        expenses,
        cashMovements,
        cashBalanceData,
        currentCashBalance,
        chartData,
        uniqueCategories,
        isLoading,
    } = useCashAnalysisData(transactions);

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
            <CashAnalysisHeader currentCashBalance={currentCashBalance} totalTracked={totalTracked} />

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

            {cashMovements.length > 0 && <CashMovementsTable movements={cashMovements} />}
        </div>
    );
}
