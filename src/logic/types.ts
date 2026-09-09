/**
 * Core Data Models
 */
export interface Transaction {
    datetime: string;
    date: string;
    account_type: string;
    category: string;
    type: string;
    asset_class: string;
    name: string;
    symbol: string;
    shares: number | null;
    price: number | null;
    amount: number | null;
    fee: number | null;
    tax: number | null;
    currency: string;
    mcc_code: string;
}

export type TransactionCategory =
    | "DAILY_SPENDING" | "ATM_WITHDRAWAL" | "INCOME_AND_REWARDS"
    | "TRADING_PEA" | "TRADING_CTO" | "TRADING_CRYPTO"
    | "PRIVATE_EQUITY" | "CASH_IN_OUT" | "INTERNAL_TRANSFERS"
    | "CORPORATE_ACTIONS" | "FEES_AND_TAXES" | "UNCLASSIFIED";

export interface Position {
    Name: string;
    Symbol: string;
    Account: string;
    Quantity: number;
    Price: number;
    TotalValue: number;
    PendingCash: number;
    /** First date the position was opened (YYYY-MM-DD). */
    FirstEntryDate?: string;
    /** Last date the position was fully closed (YYYY-MM-DD). Set for sold positions. */
    LastExitDate?: string;
    TradegateTicker?: string;
    Currency?: string;
}

export interface RoiRecord {
    Date: string;
    Name: string;
    Symbol: string;
    Invested: number;
    /** Trade price for this row (buy or sell). */
    BuyPrice: number;
    /** Exit / mark price used for ROI (sell price if realized, else current). */
    CurrentPrice: number;
    DaysHeld: number;
    RoiAbs: number;
    RoiAnn: number;
    Type: string;
    /** True when ROI is vs a matched sell rather than a live mark. */
    Realized?: boolean;
}

export interface ChartPoint {
    date: string;
    price: number;
}

export interface PortfolioChartPoint {
    date: string;
    absoluteValue: number;
    relativeReturn: number;
    [key: string]: string | number;
}

export interface YearlyRoiData {
    year: string;
    portfolioRoi: number;
    assetRois: Record<string, number>;
}

/** How yearly / card ROI is computed. */
export type RoiMethod = 'intrayear' | 'year_start' | 'xirr';

export interface PortfolioHistoryResult {
    history: PortfolioChartPoint[];
    /** @deprecated prefer yearlyRoisByMethod + selected method */
    yearlyRois: YearlyRoiData[];
    yearlyRoisByMethod: Record<RoiMethod, YearlyRoiData[]>;
    symbols?: string[];
    symbolNames?: Record<string, string>;
    /** Lifetime portfolio XIRR (cash flows + final mark). */
    xirr?: number | null;
    cashBalance?: number;
}
