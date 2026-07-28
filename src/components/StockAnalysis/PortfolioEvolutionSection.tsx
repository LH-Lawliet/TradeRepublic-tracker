import type { PortfolioChartPoint } from '../../logic/types';
import { t } from '../../i18n/config';
import PortfolioChart from '../Chart/PortfolioChart';

interface Props {
    chartData: PortfolioChartPoint[];
    isChartLoading: boolean;
    chartMode: 'ABSOLUTE' | 'RELATIVE';
    isMerged: boolean;
    isStacked: boolean;
    activeSymbols: string[];
    symbolNames: Record<string, string>;
    onToggleMerged: () => void;
    onToggleStacked: () => void;
    onSetChartMode: (mode: 'ABSOLUTE' | 'RELATIVE') => void;
}

export default function PortfolioEvolutionSection({
    chartData,
    isChartLoading,
    chartMode,
    isMerged,
    isStacked,
    activeSymbols,
    symbolNames,
    onToggleMerged,
    onToggleStacked,
    onSetChartMode,
}: Props) {
    return (
        <div className="global-chart-section">
            <div className="chart-header">
                <h3>{t('portfolio_evolution')}</h3>
                <div className="chart-toggles">
                    <button
                        className={isMerged ? 'active' : ''}
                        onClick={onToggleMerged}
                    >
                        {isMerged ? t('chart_merged') : t('chart_separated')}
                    </button>

                    {!isMerged && (
                        <button
                            className={isStacked ? 'active' : ''}
                            onClick={onToggleStacked}
                        >
                            {isStacked ? t('chart_stacked') : t('chart_overlapped')}
                        </button>
                    )}

                    <button
                        className={chartMode === 'ABSOLUTE' ? 'active' : ''}
                        onClick={() => onSetChartMode('ABSOLUTE')}
                    >
                        {t('mode_absolute')}
                    </button>
                    <button
                        className={chartMode === 'RELATIVE' ? 'active' : ''}
                        onClick={() => onSetChartMode('RELATIVE')}
                    >
                        {t('mode_relative')}
                    </button>
                </div>
            </div>
            <div className="chart-wrapper">
                {isChartLoading ? (
                    <p>{t('loading_chart')}</p>
                ) : (
                    <PortfolioChart
                        data={chartData}
                        mode={chartMode}
                        symbols={activeSymbols}
                        symbolNames={symbolNames} // Passed the newly created map here
                        isStacked={isStacked}
                        isMerged={isMerged}
                    />
                )}
            </div>
        </div>
    );
}
