import React, { useMemo, useState } from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';
import type { PortfolioChartPoint } from '../../logic/types';
import { t } from '../../i18n/config';
import { axisTickStyle, chartTheme } from '../../theme/cssVars';
import { getChartColor } from '../../theme/chartPalette';
import {
    CHART_FILL_OPACITY,
    CHART_FILL_OPACITY_STACKED,
    CHART_MAX_POINTS,
    CHART_MIN_TICK_GAP_WIDE,
    CHART_STROKE_WIDTH,
} from '../../theme/charts';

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
    const displayData = useMemo(() => {
        if (data.length <= CHART_MAX_POINTS) {
            return data;
        }

        // Calculate how many points to skip to keep the total under CHART_MAX_POINTS
        const step = Math.ceil(data.length / CHART_MAX_POINTS);

        return data.filter((_, index, arr) =>
            // Always keep the first point, the last point, and every 'step' point
            index === 0 || index === arr.length - 1 || index % step === 0
        );
    }, [data]);

    if (displayData.length === 0 || (symbols.length === 0 && !isMerged)) {
        return <p>{t('no_chart_data')}</p>;
    }

    const isAbsolute = mode === 'ABSOLUTE';
    const domain: [any, any] = (isStacked && !isMerged) ? [0, 'auto'] : ['auto', 'auto'];

    // Custom Tooltip that filters out un-hovered stack items
    const renderCustomTooltip = ({ active, payload, label }: any) => {
        if (!active || !payload || !payload.length) return null;

        // If in separated mode and hovering over a specific symbol, filter the tooltip data
        const displayPayload = (!isMerged && hoveredSymbol)
            ? payload.filter((entry: any) =>
                entry.dataKey === `${hoveredSymbol}_absolute` ||
                entry.dataKey === `${hoveredSymbol}_relative`
            )
            : payload;

        if (displayPayload.length === 0) return null;

        return (
            <div className="custom-tooltip">
                <p className="tooltip-label">{label}</p>
                {displayPayload.map((entry: any) => {
                    const safeName = String(entry.name || entry.dataKey || '');
                    const cleanName = safeName.replace('_absolute', '').replace('_relative', '');
                    const labelName = (cleanName === 'absoluteValue' || cleanName === 'relativeReturn')
                        ? t('total_portfolio')
                        : (symbolNames[cleanName] || cleanName);

                    const val = Number(entry.value) || 0;
                    const valueStr = isAbsolute ? `€${val.toFixed(2)}` : `${val.toFixed(2)}%`;

                    return (
                        <div key={entry.dataKey} className="tooltip-entry">
                            <span className="tooltip-dot" style={{ color: entry.color }}>●</span>
                            {labelName}: {valueStr}
                        </div>
                    );
                })}
            </div>
        );
    };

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
                    tickFormatter={(val) => isAbsolute ? `€${val.toFixed(0)}` : `${val.toFixed(2)}%`}
                />
                <Tooltip content={renderCustomTooltip} />

                {isMerged ? (
                    <Area
                        key="merged-total"
                        type="monotone"
                        dataKey={isAbsolute ? "absoluteValue" : "relativeReturn"}
                        stroke={getChartColor(0)}
                        fill={getChartColor(0)}
                        fillOpacity={CHART_FILL_OPACITY}
                        strokeWidth={CHART_STROKE_WIDTH}
                        isAnimationActive={false}
                    />
                ) : (
                    symbols.map((sym, index) => {
                        const color = getChartColor(index);
                        const dataKey = isAbsolute ? `${sym}_absolute` : `${sym}_relative`;

                        return (
                            <Area
                                key={sym}
                                type="monotone"
                                dataKey={dataKey}
                                stackId={isStacked ? "1" : undefined}
                                stroke={color}
                                fill={color}
                                fillOpacity={isStacked ? CHART_FILL_OPACITY_STACKED : CHART_FILL_OPACITY}
                                strokeWidth={CHART_STROKE_WIDTH}
                                isAnimationActive={false}
                                onMouseEnter={() => setHoveredSymbol(sym)}
                            />
                        );
                    })
                )}
            </AreaChart>
        </ResponsiveContainer>
    );
}

// Wrap the export in React.memo to prevent unnecessary SVG recalculations
export default React.memo(PortfolioChart);