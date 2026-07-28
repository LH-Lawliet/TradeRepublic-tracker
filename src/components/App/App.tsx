import { t } from '../../i18n/config';
import CashAnalysis from '../CashAnalysis/CashAnalysis';
import Uploader from '../Uploader/Uploader';
import TransactionTable from '../Transactions/TransactionTable';
import StockAnalysis from '../StockAnalysis/StockAnalysis';
import IncomeAnalysis from '../IncomeAnalysis/IncomeAnalysis';
import PositionDetail from '../PositionDetail/PositionDetail';
import ExpenseMonthDetail from '../CashAnalysis/ExpenseMonthDetail';
import MarketDataControls from './MarketDataControls';
import { useAppState } from './useAppState';
import './App.css';

export default function App() {
    const {
        view,
        setView,
        transactions,
        positions,
        selectedPos,
        selectedMonth,
        useExternalMarketData,
        handleUpload,
        handleAnalyze,
        handleSelectPosition,
        handleSelectMonth,
        handleMarketDataToggle,
    } = useAppState();

    return (
        <div className="app-container">
            {transactions.length > 0 && (
                <MarketDataControls
                    enabled={useExternalMarketData}
                    onToggle={handleMarketDataToggle}
                />
            )}

            {view === 'UPLOAD' && <Uploader onUpload={handleUpload} />}

            {view === 'TRANSACTIONS' && (
                <div className="view-wrapper">
                    <div className="action-buttons">
                        <button onClick={handleAnalyze}>{t('analyze_stocks')}</button>
                        <button className="btn-secondary" onClick={() => setView('CASH')}>
                            {t('analyze_cash')}
                        </button>
                        <button className="btn-income" onClick={() => setView('INCOME')}>
                            {t('analyze_income')}
                        </button>
                    </div>
                    <TransactionTable transactions={transactions} />
                </div>
            )}

            {view === 'ANALYSIS' && (
                <StockAnalysis
                    positions={positions}
                    transactions={transactions}
                    onSelectPosition={handleSelectPosition}
                    useExternalMarketData={useExternalMarketData}
                    onBack={() => setView('TRANSACTIONS')}
                />
            )}

            {view === 'DETAIL' && selectedPos && (
                <PositionDetail
                    position={selectedPos}
                    transactions={transactions}
                    onBack={() => setView('ANALYSIS')}
                    useExternalMarketData={useExternalMarketData}
                />
            )}

            {view === 'CASH' && (
                <div className="view-wrapper">
                    <button className="back-btn" onClick={() => setView('TRANSACTIONS')}>
                        &larr; {t('back_to_transactions')}
                    </button>
                    <CashAnalysis
                        transactions={transactions}
                        onSelectMonth={handleSelectMonth}
                    />
                </div>
            )}

            {view === 'CASH_MONTH' && selectedMonth && (
                <ExpenseMonthDetail
                    month={selectedMonth}
                    transactions={transactions}
                    onBack={() => setView('CASH')}
                />
            )}

            {view === 'INCOME' && (
                <div className="view-wrapper">
                    <button className="back-btn" onClick={() => setView('TRANSACTIONS')}>
                        &larr; {t('back_to_transactions')}
                    </button>
                    <IncomeAnalysis transactions={transactions} />
                </div>
            )}
        </div>
    );
}
