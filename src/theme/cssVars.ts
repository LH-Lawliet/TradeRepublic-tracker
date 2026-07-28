const cache = new Map<string, string>();

/** Reads a CSS custom property from :root, with a fallback for SSR or missing vars. */
export function cssVar(name: string, fallback: string): string {
    if (typeof document === 'undefined') return fallback;

    if (!cache.has(name)) {
        const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
        cache.set(name, value || fallback);
    }

    return cache.get(name)!;
}

/** Theme colors for Recharts and inline styles — mirrors :root tokens in app.css. */
export const chartTheme = {
    axisStroke: () => cssVar('--text-secondary', '#94a3b8'),
    tickFill: () => cssVar('--text-secondary', '#94a3b8'),
    tickFontSize: () => cssVar('--font-size-sm', '0.8rem'),
    tooltipBg: () => cssVar('--bg-secondary', '#1e293b'),
    tooltipText: () => cssVar('--text-primary', '#f8fafc'),
    accentLine: () => cssVar('--accent-color', '#3b82f6'),
    positive: () => cssVar('--positive-color', '#22c55e'),
    negative: () => cssVar('--negative-color', '#ef4444'),
    info: () => cssVar('--info-color', '#38bdf8'),
    warning: () => cssVar('--warning-color', '#f59e0b'),
    fallback: () => cssVar('--chart-fallback-color', '#8884d8'),
    borderRadius: () => cssVar('--border-radius', '0.5vw'),
    transparent: 'transparent',
} as const;

export function tooltipContentStyle() {
    return {
        backgroundColor: chartTheme.tooltipBg(),
        border: 'none',
        borderRadius: chartTheme.borderRadius(),
    };
}

export function tooltipItemStyle() {
    return { color: chartTheme.tooltipText() };
}

export function axisTickStyle() {
    return { fill: chartTheme.tickFill(), fontSize: chartTheme.tickFontSize() };
}

export function legendWrapperStyle() {
    return { fontSize: chartTheme.tickFontSize(), color: chartTheme.tickFill() };
}

/** Appends a hex alpha suffix to a color (e.g. `#10b981` → `#10b98133`). */
export function withAlphaSuffix(color: string, suffix = CATEGORY_BADGE_ALPHA_SUFFIX): string {
    return `${color}${suffix}`;
}

export const CATEGORY_BADGE_ALPHA_SUFFIX = '33';
