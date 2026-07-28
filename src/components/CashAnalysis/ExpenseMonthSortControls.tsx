import type { ExpenseSortKey } from '../../logic/cash';
import { t } from '../../i18n/config';

interface Props {
    sortBy: ExpenseSortKey;
    onSortChange: (sort: ExpenseSortKey) => void;
}

export default function ExpenseMonthSortControls({ sortBy, onSortChange }: Props) {
    return (
        <div className="expense-month-sort">
            <span>{t('sort_by')}</span>
            <button
                type="button"
                className={`sort-toggle ${sortBy === 'date' ? 'active' : ''}`}
                onClick={() => onSortChange('date')}
            >
                {t('date')}
            </button>
            <button
                type="button"
                className={`sort-toggle ${sortBy === 'amount' ? 'active' : ''}`}
                onClick={() => onSortChange('amount')}
            >
                {t('amount')}
            </button>
        </div>
    );
}
