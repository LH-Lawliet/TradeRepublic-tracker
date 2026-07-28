import { useMemo } from 'react';
import { ResponsiveContainer, PieChart, Pie, Tooltip, Cell } from 'recharts';
import type { Position } from '../../logic/types';
import { assetSliceStyle, buildDistributionData } from '../../logic/distribution';
import { formatEuroValue } from '../../logic/format';
import { t } from '../../i18n/config';
import { getChartColor } from '../../theme/chartPalette';
import { tooltipContentStyle, tooltipItemStyle } from '../../theme/cssVars';
import {
    CHART_STROKE_WIDTH,
    CHART_STROKE_WIDTH_THICK,
    PIE_INNER_RADIUS,
    PIE_LABEL_MIN_PERCENT,
    PIE_OUTER_INNER,
    PIE_OUTER_RADIUS,
} from '../../theme/charts';
import './DistributionChart.css';

interface Props {
    positions: Position[];
}

export default function DistributionChart({ positions }: Props) {
    const { categoryData, assetData } = useMemo(
        () => buildDistributionData(positions),
        [positions],
    );

    if (assetData.length === 0) return null;

    return (
        <div className="distribution-section">
            <header className="chart-header">
                <h3>{t('portfolio_distribution')}</h3>
            </header>
            <div className="pie-wrapper">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        {/* Inner Ring: Categories */}
                        <Pie
                            data={categoryData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            outerRadius={PIE_INNER_RADIUS}
                            stroke="var(--bg-secondary)"
                            strokeWidth={CHART_STROKE_WIDTH_THICK}
                        >
                            {categoryData.map((entry, index) => (
                                <Cell key={`cat-${index}`} fill={getChartColor(entry.colorIndex)} />
                            ))}
                        </Pie>

                        {/* Outer Ring: Assets */}
                        <Pie
                            data={assetData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius={PIE_OUTER_INNER}
                            outerRadius={PIE_OUTER_RADIUS}
                            stroke="var(--bg-secondary)"
                            strokeWidth={CHART_STROKE_WIDTH}
                            label={({ name, percent = 0 }: any) =>
                                percent > PIE_LABEL_MIN_PERCENT
                                    ? `${name} ${(percent * 100).toFixed(0)}%`
                                    : ''
                            }
                            labelLine={false}
                        >
                            {assetData.map((entry, index) => {
                                const style = assetSliceStyle(entry, index);
                                return (
                                    <Cell
                                        key={`ast-${index}`}
                                        fill={style.fill}
                                        fillOpacity={style.fillOpacity}
                                    />
                                );
                            })}
                        </Pie>

                        <Tooltip
                            contentStyle={tooltipContentStyle()}
                            itemStyle={tooltipItemStyle()}
                            formatter={(value: any) => formatEuroValue(value)}
                        />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
