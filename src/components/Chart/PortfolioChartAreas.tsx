import { memo } from 'react';
import { Area } from 'recharts';
import { getChartColor } from '../../theme/chartPalette';
import {
    CHART_FILL_OPACITY,
    CHART_FILL_OPACITY_STACKED,
    CHART_STROKE_WIDTH,
} from '../../theme/charts';

interface Props {
    isAbsolute: boolean;
    isMerged: boolean;
    isStacked: boolean;
    symbols: string[];
    onHoverSymbol: (symbol: string) => void;
}

/** Renders portfolio area layers. Memoized so view toggles skip React reconciliation. */
function PortfolioChartAreas({
    isAbsolute,
    isMerged,
    isStacked,
    symbols,
    onHoverSymbol,
}: Props) {
    if (isMerged) {
        return (
            <Area
                key="merged-total"
                type="monotone"
                dataKey={isAbsolute ? 'absoluteValue' : 'relativeReturn'}
                stroke={getChartColor(0)}
                fill={getChartColor(0)}
                fillOpacity={CHART_FILL_OPACITY}
                strokeWidth={CHART_STROKE_WIDTH}
                isAnimationActive={false}
            />
        );
    }

    // Use a stable stackId string so toggling overlapped/stacked only changes geometry, not mount keys.
    const stackId = isStacked ? 'portfolio-stack' : undefined;

    return (
        <>
            {symbols.map((sym, index) => {
                const color = getChartColor(index);
                const dataKey = isAbsolute ? `${sym}_absolute` : `${sym}_relative`;

                return (
                    <Area
                        key={sym}
                        type="monotone"
                        dataKey={dataKey}
                        stackId={stackId}
                        stroke={color}
                        fill={color}
                        fillOpacity={isStacked ? CHART_FILL_OPACITY_STACKED : CHART_FILL_OPACITY}
                        strokeWidth={CHART_STROKE_WIDTH}
                        isAnimationActive={false}
                        onMouseEnter={() => onHoverSymbol(sym)}
                    />
                );
            })}
        </>
    );
}

export default memo(PortfolioChartAreas);
