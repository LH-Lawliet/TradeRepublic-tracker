import { memo, useMemo, useState } from 'react';
import { ResponsiveContainer, AreaChart, XAxis, YAxis, Tooltip } from 'recharts';
import type { PortfolioChartPoint } from '../../logic/types';
import { downsampleSeries } from '../../logic/chartData';
import { formatEuro, formatPercentPoints } from '../../logic/format';
import { t } from '../../i18n/config';
import { axisTickStyle, chartTheme } from '../../theme/cssVars';
import { CHART_MAX_POINTS, CHART_MIN_TICK_GAP_WIDE } from '../../theme/charts';
import PortfolioChartTooltip from './PortfolioChartTooltip';
import PortfolioChartAreas from './PortfolioChartAreas';

interface Props {
    data: PortfolioChartPoint[];
    mode: 'ABSOLUTE' | 'RELATIVE';
    symbols: string[];
    symbolNames: Record<string, string>; // Added prop to receive the symbol-to-name mapping
    isStacked: boolean;
    isMerged: boolean;
}

function PortfolioChart({ data, mode, symbols, symbolNames, isStacked, isMerged }: Props) {
    // State to track which specific Area is being hovered
    const [hoveredSymbol, setHoveredSymbol] = useState<string | null>(null);

    // 1. Dynamic Downsampling Logic
    const displayData = useMemo(
        () => downsampleSeries(data, CHART_MAX_POINTS),
        [data],
    );

    if (displayData.length === 0 || (symbols.length === 0 && !isMerged)) {
        return <p>{t('no_chart_data')}</p>;
    }

    const isAbsolute = mode === 'ABSOLUTE';
    const domain: [any, any] = (isStacked && !isMerged) ? [0, 'auto'] : ['auto', 'auto'];

    return (
        <ResponsiveContainer width="100%" height="100%">
            {/* 2. Feed the decimated data to the chart, clear hover on mouse leave */}
            <AreaChart data={displayData} onMouseLeave={() => setHoveredSymbol(null)}>
                <XAxis
                    dataKey="date"
                    stroke={chartTheme.axisStroke()}
                    tick={axisTickStyle()}
                    minTickGap={CHART_MIN_TICK_GAP_WIDE}
                />
                <YAxis
                    domain={domain}
                    stroke={chartTheme.axisStroke()}
                    tick={axisTickStyle()}
                    tickFormatter={(val) =>
                        isAbsolute ? formatEuro(val, 0) : formatPercentPoints(val)
                    }
                />
                <Tooltip
                    content={(props) => (
                        <PortfolioChartTooltip
                            active={props.active}
                            payload={props.payload as any}
                            label={props.label as string | undefined}
                            isAbsolute={isAbsolute}
                            isMerged={isMerged}
                            hoveredSymbol={hoveredSymbol}
                            symbolNames={symbolNames}
                        />
                    )}
                />
                <PortfolioChartAreas
                    isAbsolute={isAbsolute}
                    isMerged={isMerged}
                    isStacked={isStacked}
                    symbols={symbols}
                    onHoverSymbol={setHoveredSymbol}
                />
            </AreaChart>
        </ResponsiveContainer>
    );
}

// Wrap the export in React.memo to prevent unnecessary SVG recalculations
export default memo(PortfolioChart);
