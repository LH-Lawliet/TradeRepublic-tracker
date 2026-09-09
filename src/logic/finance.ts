import type { Transaction, TransactionCategory, Position, RoiRecord, ChartPoint } from './types';
import { getTransactionDate } from './transactions';

const QTY_EPSILON = 0.000001;

/** Stable React key for positions that may share the same ISIN and name across accounts. */
export function getPositionKey(position: Position): string {
    return `${position.Symbol}|${position.Name}|${position.Account}`;
}

export function isOpenPosition(position: Position): boolean {
    return position.Quantity > QTY_EPSILON || position.PendingCash > 0.01;
}

export function isSoldPosition(position: Position): boolean {
    return !isOpenPosition(position) && Boolean(position.LastExitDate);
}

export function normalizeTransactionType(type: string | null | undefined): string {
    return String(type || "")
        .trim()
        .toUpperCase()
        .replace(/[\s-]+/g, "_");
}

function absoluteNumber(value: number | null | undefined): number {
    const numeric = Number(value);
    return Number.isFinite(numeric) ? Math.abs(numeric) : 0;
}

export function getTaxAmount(tx: Transaction): number {
    return absoluteNumber(tx.tax);
}

export function getFeeAmount(tx: Transaction): number {
    return absoluteNumber(tx.fee);
}

export function getNetAmount(tx: Transaction): number {
    return Math.max(0, absoluteNumber(tx.amount) - getTaxAmount(tx) - getFeeAmount(tx));
}

export function isIncomeTransaction(tx: Transaction): boolean {
    const type = normalizeTransactionType(tx.type);
    return type === "DIVIDEND" || type === "INTEREST" || type === "INTEREST_PAYMENT";
}

export function categorizeTransaction(tx: Transaction): TransactionCategory {
    if (["CARD_TRANSACTION", "CARD_TRANSACTION_INTERNATIONAL"].includes(tx.type)) {
        return tx.mcc_code === "6011" ? "ATM_WITHDRAWAL" : "DAILY_SPENDING";
    }
    if (["DIVIDEND", "INTEREST_PAYMENT", "BENEFITS_SAVEBACK", "PEA_MARKETING", "BONUS", "GIFT"].includes(tx.type)) {
        return "INCOME_AND_REWARDS";
    }
    if (tx.category === "TRADING" || ["PRIVATE_MARKET_BUY", "IPO_SUBSCRIPTION"].includes(tx.type)) {
        if (tx.asset_class === "CRYPTO") return "TRADING_CRYPTO";
        if (tx.asset_class === "PRIVATE_FUND" || tx.type === "PRIVATE_MARKET_BUY") return "PRIVATE_EQUITY";
        if (tx.account_type === "PEA") return "TRADING_PEA";
        return "TRADING_CTO";
    }
    if (["TRANSFER_INSTANT_INBOUND", "TRANSFER_INBOUND", "CUSTOMER_INBOUND", "MANUAL_CASH_TRANSFER"].includes(tx.type)) {
        return "CASH_IN_OUT";
    }
    if (["TRANSFER_IN", "TRANSFER_OUT"].includes(tx.type)) return "INTERNAL_TRANSFERS";
    if (["SPLIT", "FREE_RECEIPT"].includes(tx.type)) return "CORPORATE_ACTIONS";
    if (["CARD_ORDERING_FEE", "TAX_OPTIMIZATION"].includes(tx.type)) return "FEES_AND_TAXES";

    return "UNCLASSIFIED";
}

export function getPositionCategory(tx: Transaction): string {
    if (tx.asset_class === "CRYPTO" || tx.symbol === "BTC" || tx.symbol === "ETH") return "CRYPTO";
    if (tx.asset_class === "BOND") return "BOND";
    if (tx.asset_class === "PRIVATE_FUND") return "PRIVATE_EQUITY";
    return tx.account_type;
}

/**
 * Dilute open lots when a split credits additional shares (Trade Republic style).
 * Total cost basis is preserved; per-share entry price falls as share count rises.
 */
export function applyShareSplitToLots<T extends { shares: number; entryPrice: number }>(
    lots: T[],
    additionalShares: number,
): void {
    if (additionalShares === 0 || lots.length === 0) return;

    const total = lots.reduce((sum, lot) => sum + lot.shares, 0);
    if (total <= 0.0000001) return;

    for (const lot of lots) {
        if (lot.shares <= 0.0000001 || lot.entryPrice <= 0) continue;
        const extra = additionalShares * (lot.shares / total);
        const cost = lot.shares * lot.entryPrice;
        lot.shares += extra;
        lot.entryPrice = cost / lot.shares;
    }
}

export function getTradeQuantityDelta(tx: Transaction): number | null {
    const rawShares = Number(tx.shares);
    if (!Number.isFinite(rawShares) || rawShares === 0) {
        return null;
    }

    const quantity = Math.abs(rawShares);
    const type = normalizeTransactionType(tx.type);

    // Cash income rows often carry a share count for reference — never change position qty.
    if (
        type === "DIVIDEND" ||
        type.includes("INTEREST") ||
        type === "DISTRIBUTION"
    ) {
        return null;
    }

    // Trade Republic DELIVERY rebookings are always a -qty/+qty FREE_RECEIPT pair
    // with no economic effect — ignore them so they cannot inflate quantities.
    if (type.includes("FREE_RECEIPT")) {
        return null;
    }

    // Trade Republic BUYs are always +shares; SELLs are always -shares in the export.
    // Normalize by type so either sign convention still works.
    if (type.includes("BUY")) {
        return quantity;
    }

    if (type.includes("SELL")) {
        return -quantity;
    }

    // Deliveries / transfers / corporate actions: trust the export sign.
    if (
        type.includes("TRANSFER_IN") ||
        type.includes("TRANSFER_OUT") ||
        type.includes("INBOUND") ||
        type.includes("OUTBOUND") ||
        type.includes("RECEIPT") ||
        type.includes("BOOK_OUT") ||
        type.includes("AUSBUCH") ||
        type.includes("REDEMPTION") ||
        type.includes("TILGUNG") ||
        type.includes("MATURITY") ||
        type.includes("EXPIR") ||
        type.includes("WORTHLESS") ||
        type.includes("DELIST") ||
        type.includes("SPLIT")
    ) {
        return rawShares;
    }

    return rawShares;
}

export function calculatePositions(transactions: Transaction[]): Position[] {
    const map: Record<string, Position> = {};
    const sorted = [...transactions].sort((a, b) =>
        getTransactionDate(a).localeCompare(getTransactionDate(b))
    );

    for (const tx of sorted) {
        const posCategory = getPositionCategory(tx);
        const key = `${posCategory}_${tx.symbol || tx.name}`;

        if (!map[key]) {
            map[key] = {
                Name: tx.name, Symbol: tx.symbol || "-", Account: posCategory,
                Quantity: 0, Price: 0, TotalValue: 0, PendingCash: 0
            };
        }

        if (tx.category === "CASH" && tx.type === "PRIVATE_MARKET_BUY" && tx.amount) {
            map[key].PendingCash += Math.abs(Number(tx.amount));
            continue;
        }

        if (tx.category === "CASH") continue;

        const delta = getTradeQuantityDelta(tx);
        if (delta === null) continue;

        const prevQty = map[key].Quantity;
        map[key].Quantity = Math.round((prevQty + delta) * 1000000) / 1000000;
        const date = getTransactionDate(tx);

        if (prevQty <= QTY_EPSILON && map[key].Quantity > QTY_EPSILON && date) {
            if (!map[key].FirstEntryDate) {
                map[key].FirstEntryDate = date;
            }
        }

        if (prevQty > QTY_EPSILON && map[key].Quantity <= QTY_EPSILON && date) {
            map[key].Quantity = 0;
            map[key].LastExitDate = date;
        }

        if (delta > 0 && tx.type.includes("BUY") && tx.price) {
            map[key].PendingCash -= (Math.abs(delta) * Number(tx.price));
        }

        if (tx.price && Number(tx.price) > 0) {
            map[key].Price = Number(tx.price);
        }
    }

    return Object.values(map)
        .map(p => {
            p.PendingCash = Math.max(0, Math.round(p.PendingCash * 100) / 100);
            p.TotalValue = Math.round(((p.Quantity * p.Price) + p.PendingCash) * 100) / 100;
            return p;
        })
        .filter(p => isOpenPosition(p) || isSoldPosition(p))
        .sort((a, b) => a.Name.localeCompare(b.Name));
}

function roiFromPrices(entryPrice: number, exitPrice: number, daysHeld: number): { RoiAbs: number; RoiAnn: number } {
    const safeDays = Math.max(1, daysHeld);
    const yearsHeld = safeDays / 365.25;
    const RoiAbs = (exitPrice - entryPrice) / entryPrice;
    const RoiAnn = entryPrice > 0 && exitPrice > 0
        ? Math.pow(exitPrice / entryPrice, 1 / yearsHeld) - 1
        : 0;
    return { RoiAbs, RoiAnn };
}

/**
 * Per-trade ROI: FIFO-match buys to later sells.
 * Realized buys use the matched sell price and holding period until the sell.
 * Open lots mark to `currentPrice` through today.
 * Stock splits dilute open lots without treating new shares as a fresh buy.
 */
export function calculateAssetROI(transactions: Transaction[], symbol: string, currentPrice: number): RoiRecord[] {
    const assetTxs = transactions
        .filter(t => t.symbol === symbol && getTradeQuantityDelta(t) !== null)
        .sort((a, b) => getTransactionDate(a).localeCompare(getTransactionDate(b)));

    interface OpenLot {
        tx: Transaction;
        remaining: number;
        entryPrice: number;
        matchedShares: number;
        matchedExitValue: number;
        lastSellDate: string | null;
    }

    const buyLots: OpenLot[] = [];
    const sellRows: RoiRecord[] = [];
    const MS_PER_DAY = 1000 * 60 * 60 * 24;
    const now = Date.now();

    for (const tx of assetTxs) {
        const delta = getTradeQuantityDelta(tx)!;
        const date = getTransactionDate(tx);
        const type = normalizeTransactionType(tx.type);

        if (type.includes("SPLIT")) {
            const total = buyLots.reduce((sum, lot) => sum + lot.remaining, 0);
            if (total > 0.0000001) {
                for (const lot of buyLots) {
                    if (lot.remaining <= 0.0000001 || lot.entryPrice <= 0) continue;
                    const extra = delta * (lot.remaining / total);
                    const cost = lot.remaining * lot.entryPrice;
                    lot.remaining += extra;
                    lot.entryPrice = cost / lot.remaining;
                }
            }
            continue;
        }

        if (!tx.price || !(Number(tx.price) > 0)) continue;

        const price = Number(tx.price);
        const amount = Math.abs(Number(tx.amount) || price * Math.abs(delta));

        if (delta > 0) {
            buyLots.push({
                tx,
                remaining: delta,
                entryPrice: price,
                matchedShares: 0,
                matchedExitValue: 0,
                lastSellDate: null,
            });
            continue;
        }

        let toSell = Math.abs(delta);
        while (toSell > 0.0000001) {
            const lot = buyLots.find(l => l.remaining > 0.0000001);
            if (!lot) break;
            const take = Math.min(lot.remaining, toSell);
            lot.remaining -= take;
            lot.matchedShares += take;
            lot.matchedExitValue += take * price;
            lot.lastSellDate = date;
            toSell -= take;
        }

        sellRows.push({
            Date: date,
            Name: tx.name,
            Symbol: symbol,
            Invested: amount,
            BuyPrice: price,
            CurrentPrice: price,
            DaysHeld: 0,
            RoiAbs: 0,
            RoiAnn: 0,
            Type: tx.type,
            Realized: true,
        });
    }

    const buyRecords: RoiRecord[] = buyLots.map(lot => {
        const tx = lot.tx;
        const entryPrice = lot.entryPrice;
        const date = getTransactionDate(tx);
        const amount = Math.abs(Number(tx.amount) || entryPrice * Math.abs(getTradeQuantityDelta(tx)!));
        const entryTime = new Date(date).getTime();

        const closedShares = lot.matchedShares;
        const openShares = lot.remaining;

        let exitPrice: number;
        let exitTime: number;
        let realized: boolean;

        if (closedShares > 0.0000001 && openShares <= 0.0000001) {
            exitPrice = lot.matchedExitValue / closedShares;
            exitTime = new Date(lot.lastSellDate || date).getTime();
            realized = true;
        } else if (closedShares > 0.0000001 && openShares > 0.0000001) {
            const openValue = openShares * currentPrice;
            exitPrice = (lot.matchedExitValue + openValue) / (closedShares + openShares);
            exitTime = now;
            realized = false;
        } else {
            exitPrice = currentPrice;
            exitTime = now;
            realized = false;
        }

        const daysHeld = Math.max(1, (exitTime - entryTime) / MS_PER_DAY);
        const { RoiAbs, RoiAnn } = roiFromPrices(entryPrice, exitPrice, daysHeld);

        return {
            Date: date,
            Name: tx.name,
            Symbol: symbol,
            Invested: amount,
            BuyPrice: entryPrice,
            CurrentPrice: exitPrice,
            DaysHeld: Math.round(daysHeld),
            RoiAbs,
            RoiAnn,
            Type: tx.type,
            Realized: realized,
        };
    });

    return [...buyRecords, ...sellRows].sort(
        (a, b) => new Date(a.Date).getTime() - new Date(b.Date).getTime()
    );
}

export function generateFallbackChart(symbol: string, transactions: Transaction[], startDateStr: string): ChartPoint[] {
    // Filter to only transactions with prices for this specific asset
    const assetTxs = transactions
        .filter(t => t.symbol === symbol && t.price && t.date)
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    if (assetTxs.length === 0) return [];

    const startDate = new Date(startDateStr);
    const endDate = new Date();
    const history: ChartPoint[] = [];

    let currentPrice = Number(assetTxs[0]!.price); // Default to the first known price
    let txIndex = 0;

    // Step through time day-by-day
    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
        const dateStr = d.toISOString().split('T')[0]!;

        // If we hit a transaction on or before this day, update the current known price
        while (txIndex < assetTxs.length && assetTxs[txIndex]!.date.split('T')[0]! <= dateStr) {
            currentPrice = Number(assetTxs[txIndex]!.price);
            txIndex++;
        }

        history.push({ date: dateStr, price: currentPrice });
    }

    return history;
}
