import { formatEuro, formatPercent, signedClass } from '../../logic/format';
import { t } from '../../i18n/config';

interface Props {
    totalValue: number;
    cashBalance: number | null;
    xirr: number | null;
    filter: string;
    sortOrder: 'desc' | 'asc';
    categories: string[];
    onFilterChange: (value: string) => void;
    onSortOrderChange: (value: 'desc' | 'asc') => void;
}

export default function AnalysisHeader({
    totalValue,
    cashBalance,
    xirr,
    filter,
    sortOrder,
    categories,
    onFilterChange,
    onSortOrderChange,
}: Props) {
    return (
        <header className="analysis-header">
            <div className="analysis-title">
                <h2>{t('total_portfolio')}: {formatEuro(totalValue)}</h2>
                {cashBalance !== null && (
                    <span className={`cash-balance ${signedClass(cashBalance)}`}>
                        {t('cash_balance')}: {formatEuro(cashBalance)}
                    </span>
                )}
                {xirr !== null && (
                    <span className={`xirr ${signedClass(xirr)}`}>
                        {t('xirr')}: {formatPercent(xirr)}
                    </span>
                )}
            </div>
            <div className="header-controls">
                <select onChange={(e) => onFilterChange(e.target.value)} value={filter}>
                    <option value="ALL">{t('filter_all')}</option>
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <select
                    onChange={(e) => onSortOrderChange(e.target.value as 'desc' | 'asc')}
                    value={sortOrder}
                >
                    <option value="desc">{t('sort_value_highest')}</option>
                    <option value="asc">{t('sort_value_lowest')}</option>
                </select>
            </div>
        </header>
    );
}
