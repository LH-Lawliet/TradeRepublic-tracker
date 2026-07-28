import { cssVar } from './cssVars';

const CHART_COLOR_VARS = [
    '--chart-color-1',
    '--chart-color-2',
    '--chart-color-3',
    '--chart-color-4',
    '--chart-color-5',
    '--chart-color-6',
    '--chart-color-7',
    '--chart-color-8',
    '--chart-color-9',
    '--chart-color-10',
] as const;

const CHART_COLOR_FALLBACKS = [
    '#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444',
    '#ec4899', '#06b6d4', '#84cc16', '#f43f5e', '#6366f1',
] as const;

let cachedPalette: readonly string[] | null = null;

/** Returns the shared chart color palette, sourced from CSS custom properties. */
export function getChartPalette(): readonly string[] {
    if (!cachedPalette) {
        cachedPalette = CHART_COLOR_VARS.map((name, index) =>
            cssVar(name, CHART_COLOR_FALLBACKS[index]!)
        );
    }
    return cachedPalette;
}

export function getChartColor(index: number): string {
    const palette = getChartPalette();
    return palette[index % palette.length]!;
}
