import { formatEuro } from '../../logic/format';
import { t } from '../../i18n/config';

interface Props {
    totalIncome: number;
    totalDividend: number;
    totalInterest: number;
}

export default function IncomeSummaryHeader({ totalIncome, totalDividend, totalInterest }: Props) {
    return (
        <header className="income-header">
            <h2>{t('income_analysis')}</h2>
            <div className="income-summary">
                <div className="income-metric">
                    <span>{t('total_income')}</span>
                    <strong>{formatEuro(totalIncome)}</strong>
                </div>
                <div className="income-metric dividend">
                    <span>{t('dividends')}</span>
                    <strong>{formatEuro(totalDividend)}</strong>
                </div>
                <div className="income-metric interest">
                    <span>{t('interest')}</span>
                    <strong>{formatEuro(totalInterest)}</strong>
                </div>
            </div>
        </header>
    );
}
