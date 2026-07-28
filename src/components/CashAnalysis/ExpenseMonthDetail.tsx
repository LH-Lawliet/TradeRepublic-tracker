import { useMemo, useState } from 'react';
import {
    sortCategoriesBySpend,
    buildCategoryPieData,
    buildMonthlySummaries,
    sortExpenses,
    type ExpenseSortKey,
} from '../../logic/cash';
import { t } from '../../i18n/config';
import { chartTheme } from '../../theme/cssVars';
import type { Transaction } from '../../logic/types';
import ExpenseCategoryPie from './ExpenseCategoryPie';
import ExpenseMonthSortControls from './ExpenseMonthSortControls';
import ExpenseMonthTable from './ExpenseMonthTable';
import { useCashAnalysisData } from './useCashAnalysisData';
import './CashAnalysis.css';

interface Props {
    month: string;
    transactions: Transaction[];
    onBack: () => void;
}

export default function ExpenseMonthDetail({ month, transactions, onBack }: Props) {
    const [sortBy, setSortBy] = useState<ExpenseSortKey>('date');
    const { expenses, cashMovements, isLoading } = useCashAnalysisData(transactions);

    const summary = useMemo(
        () => buildMonthlySummaries(expenses, cashMovements, transactions)
            .find(entry => entry.month === month),
        [expenses, cashMovements, transactions, month],
    );

    const getCategoryColor = (category: string) =>
        expenses.find(exp => exp.category === category)?.color || chartTheme.fallback();

    const sortedExpenses = useMemo(
        () => sortExpenses(summary?.expenses ?? [], sortBy),
        [summary?.expenses, sortBy],
    );

    const pieData = useMemo(() => {
        if (!summary) {
            return [];
        }
        const categories = [...new Set(summary.expenses.map(exp => exp.category))];
        const { categoryTotals, sortedCategories } = sortCategoriesBySpend(summary.expenses, categories);
        return buildCategoryPieData(sortedCategories, categoryTotals, getCategoryColor);
    }, [summary, expenses]);

    if (isLoading) {
        return <div className="expense-month-detail"><p>{t('cash_loading')}</p></div>;
    }

    if (!summary) {
        return (
            <div className="expense-month-detail">
                <button type="button" className="back-btn" onClick={onBack}>
                    &larr; {t('back_to_expenses')}
                </button>
                <p>{t('cash_no_data')}</p>
            </div>
        );
    }

    return (
        <div className="expense-month-detail">
            <button type="button" className="back-btn" onClick={onBack}>
                &larr; {t('back_to_expenses')}
            </button>
            <h3 className="expense-month-detail-title">{summary.month}</h3>
            {pieData.length > 0 && (
                <ExpenseCategoryPie data={pieData} title={t('month_category_expenses')} />
            )}
            <div className="table-section">
                <div className="expense-month-detail-header">
                    <h3>{t('trade_history')}</h3>
                    <ExpenseMonthSortControls sortBy={sortBy} onSortChange={setSortBy} />
                </div>
                <ExpenseMonthTable expenses={sortedExpenses} />
            </div>
        </div>
    );
}
