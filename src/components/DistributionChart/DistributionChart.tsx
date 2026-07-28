import React, { useMemo } from 'react';
import { ResponsiveContainer, PieChart, Pie, Tooltip, Cell } from 'recharts';
import type { Position } from '../../logic/types';
import { t } from '../../i18n/config';
import { getChartColor } from '../../theme/chartPalette';
import { tooltipContentStyle, tooltipItemStyle } from '../../theme/cssVars';
import {
    CHART_STROKE_WIDTH,
    CHART_STROKE_WIDTH_THICK,
    PIE_INNER_RADIUS,
    PIE_LABEL_MIN_PERCENT,
    PIE_OPACITY_BASE,
    PIE_OPACITY_MOD,
    PIE_OPACITY_STEP,
    PIE_OUTER_INNER,
    PIE_OUTER_RADIUS,
} from '../../theme/charts';
import './DistributionChart.css';

interface Props {
    positions: Position[];
}

export default function DistributionChart({ positions }: Props) {
    const { categoryData, assetData } = useMemo(() => {
        // 1. Filter out zero/negative values
        const validPositions = positions.filter(p => p.TotalValue > 0);

        // 2. Group positions hierarchically
        const grouped: Record<string, { total: number, assets: any[] }> = {};
        validPositions.forEach(p => {
            let group = grouped[p.Account];
            if (!group) {
                group = { total: 0, assets: [] };
                grouped[p.Account] = group;
            }
            group.total += p.TotalValue;
            group.assets.push({
                name: p.Name || p.Symbol,
                value: p.TotalValue,
                category: p.Account
            });
        });

        // 3. Extract entries and sort categories by their total value (largest categories first)
        const sortedEntries = Object.entries(grouped).sort(
            ([, infoA], [, infoB]) => infoB.total - infoA.total
        );

        const categoryData: any[] = [];
        const assetData: any[] = [];

        // 4. Build the flattened arrays sequentially to preserve angular alignment
        sortedEntries.forEach(([catName, catInfo], index) => {
            // Push the inner ring data
            categoryData.push({
                name: catName,
                value: catInfo.total,
                colorIndex: index // Keep track of the color index for the outer ring
            });

            // Sort assets within this specific category
            const sortedAssets = catInfo.assets.sort((a, b) => b.value - a.value);

            // Push the outer ring data, tagging them with the parent's color index
            sortedAssets.forEach(asset => {
                assetData.push({
                    ...asset,
                    colorIndex: index
                });
            });
        });

        return { categoryData, assetData };
    }, [positions]);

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
                            label={({ name, percent = 0 }: any) => percent > PIE_LABEL_MIN_PERCENT ? `${name} ${(percent * 100).toFixed(0)}%` : ''}
                            labelLine={false}
                        >
                            {assetData.map((entry, index) => {
                                const baseColor = getChartColor(entry.colorIndex);
                                // Varies opacity slightly so assets of the same category don't blend entirely
                                const opacity = PIE_OPACITY_BASE - (index % PIE_OPACITY_MOD) * PIE_OPACITY_STEP;
                                return <Cell key={`ast-${index}`} fill={baseColor} fillOpacity={opacity} />;
                            })}
                        </Pie>

                        <Tooltip
                            contentStyle={tooltipContentStyle()}
                            itemStyle={tooltipItemStyle()}
                            formatter={(value: any) => `€${Number(value || 0).toFixed(2)}`}
                        />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
