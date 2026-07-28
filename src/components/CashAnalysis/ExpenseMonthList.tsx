import type { MonthlyExpenseSummary } from '../../logic/cash';
import { t } from '../../i18n/config';
import ExpenseMonthCard from './ExpenseMonthCard';

interface Props {
    summaries: MonthlyExpenseSummary[];
    onSelectMonth: (month: string) => void;
}

export default function ExpenseMonthList({ summaries, onSelectMonth }: Props) {
    return (
        <div className="table-section expense-month-section">
            <h3>{t('monthly_expenses')}</h3>
            <div className="expense-month-list">
                {summaries.map(summary => (
                    <ExpenseMonthCard
                        key={summary.month}
                        month={summary.month}
                        totalExpense={summary.totalExpense}
                        totalIncoming={summary.totalIncoming}
                        totalInvestmentIncome={summary.totalInvestmentIncome}
                        totalInvestmentExpense={summary.totalInvestmentExpense}
                        topExpenses={summary.topExpenses}
                        onSelect={() => onSelectMonth(summary.month)}
                    />
                ))}
            </div>
        </div>
    );
}
