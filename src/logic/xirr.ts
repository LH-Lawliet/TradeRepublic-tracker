export interface CashFlow {
    date: string; // YYYY-MM-DD
    amount: number;
}

const MS_PER_YEAR = 365.25 * 24 * 60 * 60 * 1000;

function yearsBetween(dateA: string, dateB: string): number {
    return (new Date(dateB).getTime() - new Date(dateA).getTime()) / MS_PER_YEAR;
}

function npv(rate: number, flows: CashFlow[], basisDate: string): number {
    return flows.reduce((sum, flow) => {
        const t = yearsBetween(basisDate, flow.date);
        return sum + flow.amount / Math.pow(1 + rate, t);
    }, 0);
}

/**
 * Money-weighted annualized return (XIRR) for dated cash flows.
 * Amounts follow investor convention: negative = money out (buys / start value),
 * positive = money in (sells / end value / income).
 */
export function calculateXirr(flows: CashFlow[]): number | null {
    const cleaned = flows
        .filter(f => Number.isFinite(f.amount) && f.amount !== 0 && f.date)
        .sort((a, b) => a.date.localeCompare(b.date));

    if (cleaned.length < 2) return null;

    const hasPositive = cleaned.some(f => f.amount > 0);
    const hasNegative = cleaned.some(f => f.amount < 0);
    if (!hasPositive || !hasNegative) return null;

    const basisDate = cleaned[0]!.date;
    let low = -0.9999;
    let high = 10;
    let npvLow = npv(low, cleaned, basisDate);
    let npvHigh = npv(high, cleaned, basisDate);

    // Expand upper bound if needed
    for (let i = 0; i < 20 && npvLow * npvHigh > 0; i++) {
        high *= 2;
        npvHigh = npv(high, cleaned, basisDate);
        if (high > 1e6) return null;
    }

    if (npvLow * npvHigh > 0) return null;

    for (let i = 0; i < 80; i++) {
        const mid = (low + high) / 2;
        const npvMid = npv(mid, cleaned, basisDate);
        if (Math.abs(npvMid) < 1e-7) return mid;
        if (npvLow * npvMid <= 0) {
            high = mid;
            npvHigh = npvMid;
        } else {
            low = mid;
            npvLow = npvMid;
        }
    }

    return (low + high) / 2;
}
