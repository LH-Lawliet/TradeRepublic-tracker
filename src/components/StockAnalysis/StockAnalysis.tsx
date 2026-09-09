import type { Position, Transaction } from '../../logic/types';
import { getPositionKey } from '../../logic/finance';
import DistributionChart from '../DistributionChart/DistributionChart';
import { t } from '../../i18n/config';
import PortfolioEvolutionSection from './PortfolioEvolutionSection';
import YearlyRoiSection from './YearlyRoiSection';
import PositionCard from './PositionCard';
import AnalysisHeader from './AnalysisHeader';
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
    const data = useStockAnalysisData(positions, transactions, useExternalMarketData);

    return (
        <div className="analysis-container">
            <button className="back-btn" onClick={onBack}>&larr; {t('back_to_transactions')}</button>
            <AnalysisHeader
                totalValue={data.totalValue}
                cashBalance={data.cashBalance}
                xirr={data.xirr}
                filter={data.filter}
                sortOrder={data.sortOrder}
                categories={data.categories}
                onFilterChange={data.setFilter}
                onSortOrderChange={data.setSortOrder}
            />
            <PortfolioEvolutionSection
                chartData={data.chartData}
                isChartLoading={data.isChartLoading}
                chartMode={data.chartMode}
                isMerged={data.isMerged}
                isStacked={data.isStacked}
                activeSymbols={data.activeSymbols}
                symbolNames={data.symbolNames}
                onToggleMerged={() => data.setIsMerged(!data.isMerged)}
                onToggleStacked={() => data.setIsStacked(!data.isStacked)}
                onSetChartMode={data.setChartMode}
            />
            <DistributionChart positions={data.openPositions} />
            <YearlyRoiSection
                yearlyRois={data.yearlyRois}
                isChartLoading={data.isChartLoading}
                roiMethod={data.roiMethod}
                onRoiMethodChange={data.setRoiMethod}
            />

            <section className="positions-section">
                <h3>{t('open_positions')}</h3>
                <div className="positions-grid">
                    {data.openPositions.map(pos => (
                        <PositionCard
                            key={getPositionKey(pos)}
                            position={pos}
                            yearlyRois={data.yearlyRois}
                            onSelect={onSelectPosition}
                        />
                    ))}
                </div>
            </section>

            {data.soldPositions.length > 0 && (
                <section className="positions-section sold-section">
                    <h3>{t('sold_positions')}</h3>
                    <div className="positions-grid">
                        {data.soldPositions.map(pos => (
                            <PositionCard
                                key={getPositionKey(pos)}
                                position={pos}
                                yearlyRois={data.yearlyRois}
                                onSelect={onSelectPosition}
                                sold
                            />
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
}
