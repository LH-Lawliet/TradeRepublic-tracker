import type { IncomeGrouping } from '../../logic/income';
import { t } from '../../i18n/config';

interface Props {
    showDividends: boolean;
    showInterest: boolean;
    grouping: IncomeGrouping;
    dateFrom: string;
    dateTo: string;
    onToggleDividends: () => void;
    onToggleInterest: () => void;
    onGroupingChange: (grouping: IncomeGrouping) => void;
    onDateFromChange: (value: string) => void;
    onDateToChange: (value: string) => void;
    onResetRange: () => void;
}

export default function IncomeChartControls({
    showDividends,
    showInterest,
    grouping,
    dateFrom,
    dateTo,
    onToggleDividends,
    onToggleInterest,
    onGroupingChange,
    onDateFromChange,
    onDateToChange,
    onResetRange,
}: Props) {
    return (
        <div className="income-chart-controls">
            <div className="income-series-controls">
                <button
                    type="button"
                    className={`series-toggle dividend ${showDividends ? 'active' : ''}`}
                    onClick={onToggleDividends}
                >
                    {t('dividends')}
                </button>
                <button
                    type="button"
                    className={`series-toggle interest ${showInterest ? 'active' : ''}`}
                    onClick={onToggleInterest}
                >
                    {t('interest')}
                </button>
            </div>
            <label className="income-control">
                <span>{t('group_by')}</span>
                <select value={grouping} onChange={(event) => onGroupingChange(event.target.value as IncomeGrouping)}>
                    <option value="month">{t('group_month')}</option>
                    <option value="quarter">{t('group_quarter')}</option>
                    <option value="year">{t('group_year')}</option>
                </select>
            </label>
            <label className="income-control">
                <span>{t('date_from')}</span>
                <input type="date" value={dateFrom} onChange={(event) => onDateFromChange(event.target.value)} />
            </label>
            <label className="income-control">
                <span>{t('date_to')}</span>
                <input type="date" value={dateTo} onChange={(event) => onDateToChange(event.target.value)} />
            </label>
            <button type="button" className="range-reset" onClick={onResetRange}>
                {t('reset_range')}
            </button>
        </div>
    );
}
