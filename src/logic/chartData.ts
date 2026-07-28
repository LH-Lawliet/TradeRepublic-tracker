import type { Position } from './types';

/**
 * Keeps charts responsive by reducing dense time series while always
 * preserving the first and last points.
 */
export function downsampleSeries<T>(data: T[], maxPoints: number): T[] {
    if (data.length <= maxPoints) {
        return data;
    }

    const step = Math.ceil(data.length / maxPoints);

    return data.filter((_, index, arr) =>
        index === 0 || index === arr.length - 1 || index % step === 0
    );
}

/** Builds unique symbol list and ISIN-to-name map for portfolio charts. */
export function buildSymbolMaps(positions: Position[]) {
    const activeSymbols: string[] = [];
    const symbolNames: Record<string, string> = {};

    positions.forEach(p => {
        if (p.Symbol === '-') return;
        if (!symbolNames[p.Symbol]) {
            activeSymbols.push(p.Symbol);
            symbolNames[p.Symbol] = p.Name;
        }
    });

    return { activeSymbols, symbolNames };
}
