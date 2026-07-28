import type { ExpenseRecord } from '../../logic/cash';
import { formatEuro } from '../../logic/format';
import { t } from '../../i18n/config';

interface Props {
    month: string;
    totalExpense: number;
    totalIncoming: number;
    totalInvestmentIncome: number;
    totalInvestmentExpense: number;
    topExpenses: ExpenseRecord[];
    onSelect: () => void;
}

export default function ExpenseMonthCard({
    month,
    totalExpense,
    totalIncoming,
    totalInvestmentIncome,
    totalInvestmentExpense,
    topExpenses,
    onSelect,
}: Props) {
    return (
        <button type="button" className="expense-month-card" onClick={onSelect}>
            <h4 className="expense-month-card-title">{month}</h4>
            <div className="expense-month-stats">
                <div className="expense-month-stat spending">
                    <span>{t('total_expense')}</span>
                    <strong>{formatEuro(totalExpense)}</strong>
                </div>
                <div className="expense-month-stat positive">
                    <span>{t('total_incoming')}</span>
                    <strong>{formatEuro(totalIncoming)}</strong>
                </div>
                <div className="expense-month-stat positive">
                    <span>{t('total_investment_income')}</span>
                    <strong>{formatEuro(totalInvestmentIncome)}</strong>
                </div>
                <div className="expense-month-stat spending">
                    <span>{t('total_investment_expense')}</span>
                    <strong>{formatEuro(totalInvestmentExpense)}</strong>
                </div>
            </div>
            {topExpenses.length > 0 && (
                <div className="expense-month-top">
                    <span className="expense-month-top-label">{t('top_day_to_day_expenses')}</span>
                    <ul>
                        {topExpenses.map(exp => (
                            <li key={exp.id}>
                                <span>{exp.merchant}</span>
                                <span>{formatEuro(exp.amount)}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </button>
    );
}
