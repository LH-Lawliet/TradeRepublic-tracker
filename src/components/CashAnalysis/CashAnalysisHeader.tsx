import { formatEuro } from '../../logic/format';
import { t } from '../../i18n/config';

interface Props {
    currentCashBalance: number;
    totalTracked: number;
}

export default function CashAnalysisHeader({ currentCashBalance, totalTracked }: Props) {
    return (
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
    );
}
