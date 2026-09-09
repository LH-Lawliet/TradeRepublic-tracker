import { fetchYahooChart } from './api';
import {
    applyShareSplitToLots,
    generateFallbackChart,
    getPositionCategory,
    getTradeQuantityDelta,
    normalizeTransactionType,
} from './finance';
import type {
    Position,
    Transaction,
    PortfolioChartPoint,
    PortfolioHistoryResult,
    YearlyRoiData,
    RoiMethod,
} from './types';
import { getTransactionDate } from './transactions';
import { calculateXirr, type CashFlow } from './xirr';

interface RoiContribution {
    entryValue: number;
    exitValue: number;
}

interface ShareLot {
    shares: number;
    entryPrice: number;
}

function addContribution(
    target: RoiContribution,
    shares: number,
    entryPrice: number,
    exitPrice: number,
): void {
    if (shares <= 0.0001 || entryPrice <= 0 || exitPrice <= 0) return;
    target.entryValue += shares * entryPrice;
    target.exitValue += shares * exitPrice;
}

function sellAgainstLots(
    lots: ShareLot[],
    sharesToSell: number,
    sellPrice: number,
    contribution: RoiContribution,
): number {
    let remaining = sharesToSell;

    while (remaining > 0.0001 && lots.length > 0) {
        const lot = lots[0]!;
        const take = Math.min(lot.shares, remaining);
        addContribution(contribution, take, lot.entryPrice, sellPrice);
        lot.shares -= take;
        remaining -= take;
        if (lot.shares <= 0.0001) {
            lots.shift();
        }
    }

    return remaining;
}

/**
 * Year ROI includes:
 * - Holdings present at year start → exit at sell price if sold, else mark at year-end
 *   (or today for the incomplete current year — YTD)
 * - Same-year buy→sell round-trips
 * - When `includeIntrayearBuys`: mid-year buys still held → buy price to year-end/today mark
 * - When off: those mid-year buys wait until the following Jan 1
 */
function calculateYearlyRois(
    symbols: Set<string>,
    dateRange: string[],
    dailySnapshots: Record<string, { shares: Record<string, number>; prices: Record<string, number> }>,
    txs: Transaction[],
    averageCost: Record<string, number>,
    includeIntrayearBuys: boolean,
): YearlyRoiData[] {
    const yearlyRois: YearlyRoiData[] = [];
    const years = Array.from(new Set(dateRange.map(d => d.substring(0, 4))));

    for (let i = 0; i < years.length; i++) {
        const year = years[i]!;
        const daysInYear = dateRange.filter(d => d.startsWith(year));
        if (daysInYear.length === 0) continue;

        const firstDayOfYear = daysInYear[0]!;
        const lastDayOfYear = daysInYear[daysInYear.length - 1]!;

        let startShares: Record<string, number>;
        if (i > 0) {
            const prevYearDays = dateRange.filter(d => d.startsWith(years[i - 1]!));
            const lastDayOfPrevYear = prevYearDays[prevYearDays.length - 1]!;
            startShares = dailySnapshots[lastDayOfPrevYear]!.shares;
        } else {
            const firstIdx = dateRange.indexOf(firstDayOfYear);
            if (firstIdx > 0) {
                startShares = dailySnapshots[dateRange[firstIdx - 1]!]!.shares;
            } else {
                startShares = {};
            }
        }

        const startPrices = dailySnapshots[firstDayOfYear]!.prices;
        const endPrices = dailySnapshots[lastDayOfYear]!.prices;

        const startLots: Record<string, ShareLot[]> = {};
        const intrayearLots: Record<string, ShareLot[]> = {};
        const assetContrib: Record<string, RoiContribution> = {};

        for (const sym of symbols) {
            const shares = startShares[sym] || 0;
            if (shares > 0.0001) {
                const pStart = startPrices[sym] || averageCost[sym] || 0;
                if (pStart > 0) {
                    startLots[sym] = [{ shares, entryPrice: pStart }];
                }
            }
            intrayearLots[sym] = [];
            assetContrib[sym] = { entryValue: 0, exitValue: 0 };
        }

        const yearTxs = txs.filter(tx => getTransactionDate(tx).startsWith(year));

        for (const tx of yearTxs) {
            const sym = tx.symbol;
            if (!symbols.has(sym)) continue;

            const delta = getTradeQuantityDelta(tx);
            if (delta === null) continue;

            if (!assetContrib[sym]) assetContrib[sym] = { entryValue: 0, exitValue: 0 };
            if (!intrayearLots[sym]) intrayearLots[sym] = [];
            if (!startLots[sym]) startLots[sym] = [];

            const type = normalizeTransactionType(tx.type);

            if (type.includes("SPLIT")) {
                applyShareSplitToLots(startLots[sym]!, delta);
                applyShareSplitToLots(intrayearLots[sym]!, delta);
                continue;
            }

            if (!tx.price) continue;
            const price = Number(tx.price);
            if (!(price > 0)) continue;

            if (delta > 0) {
                intrayearLots[sym]!.push({ shares: delta, entryPrice: price });
            } else if (delta < 0) {
                let remaining = Math.abs(delta);
                remaining = sellAgainstLots(startLots[sym]!, remaining, price, assetContrib[sym]!);
                sellAgainstLots(intrayearLots[sym]!, remaining, price, assetContrib[sym]!);
            }
        }

        // Mark remaining open lots to year-end (or today for the current incomplete year).
        for (const sym of symbols) {
            const pEnd = endPrices[sym] || startPrices[sym] || averageCost[sym] || 0;
            for (const lot of startLots[sym] || []) {
                addContribution(assetContrib[sym]!, lot.shares, lot.entryPrice, pEnd);
            }
            if (includeIntrayearBuys) {
                for (const lot of intrayearLots[sym] || []) {
                    addContribution(assetContrib[sym]!, lot.shares, lot.entryPrice, pEnd);
                }
            }
        }

        let portfolioEntry = 0;
        let portfolioExit = 0;
        const assetRois: Record<string, number> = {};

        for (const sym of symbols) {
            const c = assetContrib[sym];
            if (!c || c.entryValue <= 0) continue;
            portfolioEntry += c.entryValue;
            portfolioExit += c.exitValue;
            assetRois[sym] = (c.exitValue / c.entryValue) - 1;
        }

        if (portfolioEntry > 0) {
            yearlyRois.push({
                year,
                portfolioRoi: (portfolioExit / portfolioEntry) - 1,
                assetRois,
            });
        }
    }

    return yearlyRois;
}

function portfolioValueAt(
    symbols: Set<string>,
    shares: Record<string, number>,
    prices: Record<string, number>,
    averageCost: Record<string, number>,
): number {
    let value = 0;
    for (const sym of symbols) {
        const qty = shares[sym] || 0;
        if (qty <= 0.0001) continue;
        const price = prices[sym] || averageCost[sym] || 0;
        if (price > 0) value += qty * price;
    }
    return value;
}

function assetValue(
    shares: number,
    price: number | undefined,
    fallback: number,
): number {
    if (shares <= 0.0001) return 0;
    const p = price && price > 0 ? price : fallback;
    return p > 0 ? shares * p : 0;
}

/**
 * Per-year money-weighted returns (XIRR): start mark as outflow, buys/sells as cash
 * flows, end mark as inflow. Same structure per asset for card badges.
 */
function calculateYearlyXirrRois(
    symbols: Set<string>,
    dateRange: string[],
    dailySnapshots: Record<string, { shares: Record<string, number>; prices: Record<string, number> }>,
    txs: Transaction[],
    averageCost: Record<string, number>,
): YearlyRoiData[] {
    const yearlyRois: YearlyRoiData[] = [];
    const years = Array.from(new Set(dateRange.map(d => d.substring(0, 4))));

    for (let i = 0; i < years.length; i++) {
        const year = years[i]!;
        const daysInYear = dateRange.filter(d => d.startsWith(year));
        if (daysInYear.length === 0) continue;

        const firstDayOfYear = daysInYear[0]!;
        const lastDayOfYear = daysInYear[daysInYear.length - 1]!;

        let startSnapshot: { shares: Record<string, number>; prices: Record<string, number> };
        if (i > 0) {
            const prevYearDays = dateRange.filter(d => d.startsWith(years[i - 1]!));
            const lastDayOfPrevYear = prevYearDays[prevYearDays.length - 1]!;
            startSnapshot = dailySnapshots[lastDayOfPrevYear]!;
        } else {
            const firstIdx = dateRange.indexOf(firstDayOfYear);
            startSnapshot = firstIdx > 0
                ? dailySnapshots[dateRange[firstIdx - 1]!]!
                : { shares: {}, prices: {} };
        }

        const endSnapshot = dailySnapshots[lastDayOfYear]!;
        const portfolioFlows: CashFlow[] = [];
        const assetFlows: Record<string, CashFlow[]> = {};

        for (const sym of symbols) {
            assetFlows[sym] = [];
            const startShares = startSnapshot.shares[sym] || 0;
            const startVal = assetValue(
                startShares,
                startSnapshot.prices[sym] ?? dailySnapshots[firstDayOfYear]?.prices[sym],
                averageCost[sym] || 0,
            );
            if (startVal > 0) {
                const flow = { date: firstDayOfYear, amount: -startVal };
                portfolioFlows.push(flow);
                assetFlows[sym]!.push(flow);
            }
        }

        const yearTxs = txs.filter(tx => getTransactionDate(tx).startsWith(year));
        for (const tx of yearTxs) {
            const sym = tx.symbol;
            if (!symbols.has(sym)) continue;
            const delta = getTradeQuantityDelta(tx);
            if (delta === null) continue;
            const type = normalizeTransactionType(tx.type);
            if (type.includes("SPLIT")) continue;

            const amount = Math.abs(Number(tx.amount) || 0);
            if (amount <= 0) continue;
            const date = getTransactionDate(tx);

            if (delta > 0) {
                const flow = { date, amount: -amount };
                portfolioFlows.push(flow);
                if (!assetFlows[sym]) assetFlows[sym] = [];
                assetFlows[sym]!.push(flow);
            } else if (delta < 0) {
                const flow = { date, amount: +amount };
                portfolioFlows.push(flow);
                if (!assetFlows[sym]) assetFlows[sym] = [];
                assetFlows[sym]!.push(flow);
            }
        }

        for (const sym of symbols) {
            const endShares = endSnapshot.shares[sym] || 0;
            const endVal = assetValue(endShares, endSnapshot.prices[sym], averageCost[sym] || 0);
            if (endVal > 0) {
                const flow = { date: lastDayOfYear, amount: +endVal };
                portfolioFlows.push(flow);
                if (!assetFlows[sym]) assetFlows[sym] = [];
                assetFlows[sym]!.push(flow);
            }
        }

        const portfolioRoi = calculateXirr(portfolioFlows);
        if (portfolioRoi === null) continue;

        const assetRois: Record<string, number> = {};
        for (const sym of symbols) {
            const roi = calculateXirr(assetFlows[sym] || []);
            if (roi !== null) assetRois[sym] = roi;
        }

        yearlyRois.push({ year, portfolioRoi, assetRois });
    }

    return yearlyRois;
}

function calculateLifetimeXirr(
    symbols: Set<string>,
    txs: Transaction[],
    lastSnapshot: { shares: Record<string, number>; prices: Record<string, number> } | undefined,
    averageCost: Record<string, number>,
    endDate: string,
): number | null {
    const flows: CashFlow[] = [];

    for (const tx of txs) {
        const delta = getTradeQuantityDelta(tx);
        if (delta === null) continue;
        const type = normalizeTransactionType(tx.type);
        if (type.includes("SPLIT")) continue;
        const amount = Math.abs(Number(tx.amount) || 0);
        if (amount <= 0) continue;
        const date = getTransactionDate(tx);
        if (delta > 0) flows.push({ date, amount: -amount });
        else if (delta < 0) flows.push({ date, amount: +amount });
    }

    if (lastSnapshot) {
        const endVal = portfolioValueAt(symbols, lastSnapshot.shares, lastSnapshot.prices, averageCost);
        if (endVal > 0) flows.push({ date: endDate, amount: +endVal });
    }

    return calculateXirr(flows);
}

export async function buildPortfolioHistory(
    visiblePositions: Position[],
    allTransactions: Transaction[],
    useExternalMarketData = true,
    accountFilter = 'ALL',
): Promise<PortfolioHistoryResult> {
    const emptyByMethod: Record<RoiMethod, YearlyRoiData[]> = {
        intrayear: [],
        year_start: [],
        xirr: [],
    };

    if (visiblePositions.length === 0) {
        return { history: [], yearlyRois: [], yearlyRoisByMethod: emptyByMethod, xirr: null };
    }

    // 1. Isolate symbols for open + sold positions (filtered)
    const symbols = new Set(visiblePositions.map(p => p.Symbol).filter(s => s !== '-'));

    // 2. Filter and sort transactions relevant only to these symbols
    const txs = allTransactions
        .filter(t =>
            symbols.has(t.symbol) &&
            getTransactionDate(t) &&
            getTradeQuantityDelta(t) !== null &&
            (accountFilter === 'ALL' || getPositionCategory(t) === accountFilter)
        )
        .sort((a, b) => new Date(getTransactionDate(a)).getTime() - new Date(getTransactionDate(b)).getTime());

    if (txs.length === 0) {
        return { history: [], yearlyRois: [], yearlyRoisByMethod: emptyByMethod, xirr: null };
    }

    const earliestDateStr = getTransactionDate(txs[0]!);

    // 3. Fetch historical charts for all visible symbols simultaneously
    const chartPromises = Array.from(symbols).map(async (sym) => {
        const data = useExternalMarketData
            ? await fetchYahooChart(sym, earliestDateStr, { useExternalMarketData })
            : [];
        return { sym, data };
    });

    const charts = await Promise.all(chartPromises);

    charts.forEach(chart => {
        if (chart.data.length === 0) {
            chart.data = generateFallbackChart(chart.sym, txs, earliestDateStr);
        }
    });

    const priceLookup: Record<string, Record<string, number>> = {};
    charts.forEach(({ sym, data }) => {
        priceLookup[sym] = {};
        data.forEach(pt => {
            priceLookup[sym]![pt.date] = pt.price;
        });
    });

    // 4. Generate a continuous daily timeline from the first trade to today
    const startDate = new Date(earliestDateStr);
    const endDate = new Date();
    const dateRange: string[] = [];
    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
        dateRange.push(d.toISOString().split('T')[0]!);
    }

    // 5. Walk through time day-by-day to calculate portfolio states
    const history: PortfolioChartPoint[] = [];
    const currentShares: Record<string, number> = {};
    const averageCost: Record<string, number> = {};
    let totalInvested = 0;
    let txIndex = 0;
    const lastKnownPrices: Record<string, number> = {};

    const dailySnapshots: Record<string, { shares: Record<string, number>; prices: Record<string, number> }> = {};

    for (const dateStr of dateRange) {
        while (txIndex < txs.length && getTransactionDate(txs[txIndex]!) <= dateStr) {
            const tx = txs[txIndex]!;
            const sym = tx.symbol;
            const delta = getTradeQuantityDelta(tx)!;
            const amount = Math.abs(Number(tx.amount) || 0);
            const shares = Math.abs(delta);
            const type = normalizeTransactionType(tx.type);

            if (!currentShares[sym]) {
                currentShares[sym] = 0;
                averageCost[sym] = 0;
            }

            if (type.includes("SPLIT")) {
                const prevShares = currentShares[sym]!;
                const cost = prevShares * averageCost[sym]!;
                currentShares[sym] = prevShares + delta;
                averageCost[sym] = currentShares[sym]! > 0.0001
                    ? cost / currentShares[sym]!
                    : 0;
            } else if (delta > 0) {
                const prevTotalValue = currentShares[sym]! * averageCost[sym]!;
                currentShares[sym] += shares;
                averageCost[sym] = currentShares[sym]! > 0
                    ? (prevTotalValue + amount) / currentShares[sym]!
                    : 0;
                totalInvested += amount;
            } else if (delta < 0) {
                currentShares[sym] -= shares;
                if (currentShares[sym]! <= 0.0001) currentShares[sym] = 0;

                const investedExtraction = shares * averageCost[sym]!;
                totalInvested -= investedExtraction;
            }
            txIndex++;
        }

        let dailyAbsoluteValue = 0;
        const dataPoint: PortfolioChartPoint = {
            date: dateStr,
            absoluteValue: 0,
            relativeReturn: 0,
        };

        for (const sym of symbols) {
            const symShares = currentShares[sym] || 0;
            const avgCost = averageCost[sym] || 0;

            if (symShares > 0) {
                const priceToday = priceLookup[sym]?.[dateStr];
                if (priceToday !== undefined) lastKnownPrices[sym] = priceToday;

                const currentPrice = lastKnownPrices[sym] || avgCost;
                const assetAbsolute = symShares * currentPrice;
                const assetInvested = symShares * avgCost;

                dailyAbsoluteValue += assetAbsolute;
                dataPoint[`${sym}_absolute`] = assetAbsolute;
                dataPoint[`${sym}_relative`] = totalInvested > 0
                    ? ((assetAbsolute - assetInvested) / totalInvested) * 100
                    : 0;
            } else {
                dataPoint[`${sym}_absolute`] = 0;
                dataPoint[`${sym}_relative`] = 0;
            }
        }

        dataPoint.absoluteValue = dailyAbsoluteValue;
        if (totalInvested > 0 && dailyAbsoluteValue > 0) {
            dataPoint.relativeReturn = ((dailyAbsoluteValue / totalInvested) - 1) * 100;
        }

        history.push(dataPoint);
        dailySnapshots[dateStr] = {
            shares: { ...currentShares },
            prices: { ...lastKnownPrices },
        };
    }

    const yearlyRoisIntrayear = calculateYearlyRois(
        symbols,
        dateRange,
        dailySnapshots,
        txs,
        averageCost,
        true,
    );
    const yearlyRoisYearStart = calculateYearlyRois(
        symbols,
        dateRange,
        dailySnapshots,
        txs,
        averageCost,
        false,
    );
    const yearlyRoisXirr = calculateYearlyXirrRois(
        symbols,
        dateRange,
        dailySnapshots,
        txs,
        averageCost,
    );

    const yearlyRoisByMethod: Record<RoiMethod, YearlyRoiData[]> = {
        intrayear: yearlyRoisIntrayear,
        year_start: yearlyRoisYearStart,
        xirr: yearlyRoisXirr,
    };

    const lastDay = dateRange[dateRange.length - 1]!;
    const lifetimeXirr = calculateLifetimeXirr(
        symbols,
        txs,
        dailySnapshots[lastDay],
        averageCost,
        lastDay,
    );

    const symbolNames = Array.from(symbols).reduce((map, symbol) => {
        const position = visiblePositions.find(pos => pos.Symbol === symbol);
        const transaction = txs.find(tx => tx.symbol === symbol);
        map[symbol] = position?.Name || transaction?.name || symbol;
        return map;
    }, {} as Record<string, string>);

    return {
        history,
        yearlyRois: yearlyRoisIntrayear,
        yearlyRoisByMethod,
        symbols: Array.from(symbols),
        symbolNames,
        xirr: lifetimeXirr,
    };
}
