/** Formats a number as a euro amount, e.g. `€12.34`. */
export function formatEuro(value: number, decimals = 2): string {
    return `€${value.toFixed(decimals)}`;
}

/** Formats a ratio as a percent, e.g. `0.1234` → `12.34%`. */
export function formatPercent(ratio: number, decimals = 2): string {
    return `${(ratio * 100).toFixed(decimals)}%`;
}

/** Formats a value that is already in percent points, e.g. `12.34` → `12.34%`. */
export function formatPercentPoints(value: number, decimals = 2): string {
    return `${value.toFixed(decimals)}%`;
}

/** CSS class for positive / negative signed values. */
export function signedClass(value: number): 'pos' | 'neg' {
    return value >= 0 ? 'pos' : 'neg';
}

/** Recharts tooltip / tick helper for euro values. */
export function formatEuroValue(value: unknown, decimals = 2): string {
    return formatEuro(Number(value) || 0, decimals);
}
