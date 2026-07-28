import { useMemo, useState } from 'react';
import type { Transaction } from '../../logic/types';
import { buildIncomeChartData, processIncomeTransactions } from '../../logic/income';
import { t } from '../../i18n/config';
import IncomeSummaryHeader from './IncomeSummaryHeader';
import IncomeChartControls from './IncomeChartControls';
import IncomeChart from './IncomeChart';
import './IncomeAnalysis.css';

interface Props {
    transactions: Transaction[];
}

export default function IncomeAnalysis({ transactions }: Props) {
    const income = useMemo(() => processIncomeTransactions(transactions), [transactions]);
    const [showDividends, setShowDividends] = useState(true);
    const [showInterest, setShowInterest] = useState(true);
    const [grouping, setGrouping] = useState<'month' | 'quarter' | 'year'>('month');
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');

    const chartData = useMemo(
        () => buildIncomeChartData(
            income.records,
            grouping,
            dateFrom,
            dateTo,
            showDividends,
            showInterest,
        ),
        [income.records, grouping, dateFrom, dateTo, showDividends, showInterest],
    );

    const hasVisibleSeries = showDividends || showInterest;
    const hasAnyIncome = income.records.length > 0;

    return (
        <div className="income-container">
            <IncomeSummaryHeader
                totalIncome={income.totalIncome}
                totalDividend={income.totalDividend}
                totalInterest={income.totalInterest}
            />

            <section className="income-chart-section">
                <div className="income-chart-header">
                    <h3>{t('income_chart')}</h3>
                    <IncomeChartControls
                        showDividends={showDividends}
                        showInterest={showInterest}
                        grouping={grouping}
                        dateFrom={dateFrom}
                        dateTo={dateTo}
                        onToggleDividends={() => setShowDividends(value => !value)}
                        onToggleInterest={() => setShowInterest(value => !value)}
                        onGroupingChange={setGrouping}
                        onDateFromChange={setDateFrom}
                        onDateToChange={setDateTo}
                        onResetRange={() => {
                            setDateFrom('');
                            setDateTo('');
                        }}
                    />
                </div>
                {!hasAnyIncome ? (
                    <p className="income-empty">{t('income_no_data')}</p>
                ) : !hasVisibleSeries ? (
                    <p className="income-empty">{t('income_no_series_selected')}</p>
                ) : chartData.length === 0 ? (
                    <p className="income-empty">{t('income_no_data_in_range')}</p>
                ) : (
                    <IncomeChart
                        data={chartData}
                        showDividends={showDividends}
                        showInterest={showInterest}
                    />
                )}
            </section>
        </div>
    );
}
