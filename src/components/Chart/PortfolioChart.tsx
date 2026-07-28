import { memo, useCallback, useMemo, useState } from 'react';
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
    symbolNames: Record<string, string>;
    isStacked: boolean;
    isMerged: boolean;
}

function PortfolioChart({ data, mode, symbols, symbolNames, isStacked, isMerged }: Props) {
    const [hoveredSymbol, setHoveredSymbol] = useState<string | null>(null);

    const displayData = useMemo(
        () => downsampleSeries(data, CHART_MAX_POINTS),
        [data],
    );

    const isAbsolute = mode === 'ABSOLUTE';
    const domain: [number | string, number | string] = (isStacked && !isMerged) ? [0, 'auto'] : ['auto', 'auto'];

    const renderTooltip = useCallback(
        (props: { active?: boolean; payload?: unknown; label?: string | number }) => (
            <PortfolioChartTooltip
                active={props.active}
                payload={props.payload as Parameters<typeof PortfolioChartTooltip>[0]['payload']}
                label={props.label as string | undefined}
                isAbsolute={isAbsolute}
                isMerged={isMerged}
                hoveredSymbol={hoveredSymbol}
                symbolNames={symbolNames}
            />
        ),
        [isAbsolute, isMerged, hoveredSymbol, symbolNames],
    );

    if (displayData.length === 0 || (symbols.length === 0 && !isMerged)) {
        return <p>{t('no_chart_data')}</p>;
    }

    return (
        <ResponsiveContainer width="100%" height="100%">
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
                <Tooltip content={renderTooltip} />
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

export default memo(PortfolioChart);
