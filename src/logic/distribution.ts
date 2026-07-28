import type { Position } from './types';
import { getChartColor } from '../theme/chartPalette';
import {
    PIE_OPACITY_BASE,
    PIE_OPACITY_MOD,
    PIE_OPACITY_STEP,
} from '../theme/charts';

export interface DistributionSlice {
    name: string;
    value: number;
    colorIndex: number;
    category?: string;
}

export interface DistributionData {
    categoryData: DistributionSlice[];
    assetData: DistributionSlice[];
}

/** Builds hierarchical category / asset slices for the nested pie chart. */
export function buildDistributionData(positions: Position[]): DistributionData {
    // 1. Filter out zero/negative values
    const validPositions = positions.filter(p => p.TotalValue > 0);

    // 2. Group positions hierarchically
    const grouped: Record<string, { total: number; assets: { name: string; value: number; category: string }[] }> = {};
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
            category: p.Account,
        });
    });

    // 3. Extract entries and sort categories by their total value (largest categories first)
    const sortedEntries = Object.entries(grouped).sort(
        ([, infoA], [, infoB]) => infoB.total - infoA.total
    );

    const categoryData: DistributionSlice[] = [];
    const assetData: DistributionSlice[] = [];

    // 4. Build the flattened arrays sequentially to preserve angular alignment
    sortedEntries.forEach(([catName, catInfo], index) => {
        // Push the inner ring data
        categoryData.push({
            name: catName,
            value: catInfo.total,
            colorIndex: index, // Keep track of the color index for the outer ring
        });

        // Sort assets within this specific category
        const sortedAssets = catInfo.assets.sort((a, b) => b.value - a.value);

        // Push the outer ring data, tagging them with the parent's color index
        sortedAssets.forEach(asset => {
            assetData.push({
                ...asset,
                colorIndex: index,
            });
        });
    });

    return { categoryData, assetData };
}

/** Outer-ring fill: same family color as the category, slight opacity variation. */
export function assetSliceStyle(entry: DistributionSlice, index: number) {
    const baseColor = getChartColor(entry.colorIndex);
    // Varies opacity slightly so assets of the same category don't blend entirely
    const opacity = PIE_OPACITY_BASE - (index % PIE_OPACITY_MOD) * PIE_OPACITY_STEP;
    return { fill: baseColor, fillOpacity: opacity };
}
