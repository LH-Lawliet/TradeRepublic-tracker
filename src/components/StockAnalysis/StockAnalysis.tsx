import type { Position, Transaction } from '../../logic/types';
import { formatEuro, formatPercent, signedClass } from '../../logic/format';
import DistributionChart from '../DistributionChart/DistributionChart';
import { t } from '../../i18n/config';
import PortfolioEvolutionSection from './PortfolioEvolutionSection';
import YearlyRoiSection from './YearlyRoiSection';
import PositionCard from './PositionCard';
import { useStockAnalysisData } from './useStockAnalysisData';
import './StockAnalysis.css';

interface Props {
    positions: Position[];
    transactions: Transaction[];
    onSelectPosition: (pos: Position) => void;
    useExternalMarketData: boolean;
    onBack: () => void;
}

export default function StockAnalysis({
    positions,
    transactions,
    onSelectPosition,
    useExternalMarketData,
    onBack,
}: Props) {
    const {
        filter,
        setFilter,
        sortOrder,
        setSortOrder,
        chartMode,
        setChartMode,
        isMerged,
        setIsMerged,
        isStacked,
        setIsStacked,
        chartData,
        yearlyRois,
        xirr,
        cashBalance,
        isChartLoading,
        categories,
        filteredAndSortedPositions,
        totalValue,
        activeSymbols,
        symbolNames,
    } = useStockAnalysisData(positions, transactions, useExternalMarketData);

    return (
        <div className="analysis-container">
            <button className="back-btn" onClick={onBack}>&larr; {t('back_to_transactions')}</button>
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
                    <select onChange={(e) => setFilter(e.target.value)} value={filter}>
                        <option value="ALL">{t('filter_all')}</option>
                        {categories.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>

                    <select
                        onChange={(e) => setSortOrder(e.target.value as 'desc' | 'asc')}
                        value={sortOrder}
                    >
                        <option value="desc">{t('sort_value_highest')}</option>
                        <option value="asc">{t('sort_value_lowest')}</option>
                    </select>
                </div>
            </header>

            <PortfolioEvolutionSection
                chartData={chartData}
                isChartLoading={isChartLoading}
                chartMode={chartMode}
                isMerged={isMerged}
                isStacked={isStacked}
                activeSymbols={activeSymbols}
                symbolNames={symbolNames}
                onToggleMerged={() => setIsMerged(!isMerged)}
                onToggleStacked={() => setIsStacked(!isStacked)}
                onSetChartMode={setChartMode}
            />

            <DistributionChart positions={filteredAndSortedPositions} />

            <YearlyRoiSection yearlyRois={yearlyRois} isChartLoading={isChartLoading} />

            <div className="positions-grid">
                {filteredAndSortedPositions.map(pos => (
                    <PositionCard
                        key={pos.Symbol + pos.Name}
                        position={pos}
                        yearlyRois={yearlyRois}
                        onSelect={onSelectPosition}
                    />
                ))}
            </div>
        </div>
    );
}
