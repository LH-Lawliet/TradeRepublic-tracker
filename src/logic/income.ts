import type { Transaction } from './types';
import { getFeeAmount, getNetAmount, getTaxAmount } from './finance';
import { getTransactionDate } from './transactions';

export type IncomeType = 'dividend' | 'interest';
export type IncomeGrouping = 'month' | 'quarter' | 'year';

export interface IncomeRecord {
    id: string;
    date: string;
    month: string;
    type: IncomeType;
    label: string;
    amount: number;
    grossAmount: number;
    tax: number;
    fee: number;
    asset: string;
}

export interface IncomeChartRow {
    month: string;
    sortKey: string;
    dividend: number;
    interest: number;
    total: number;
    visibleTotal: number;
}

export interface IncomeAnalysisResult {
    records: IncomeRecord[];
    totalDividend: number;
    totalInterest: number;
    totalIncome: number;
}

const DIVIDEND_TYPES = new Set(['dividend']);
const INTEREST_TYPES = new Set(['interest', 'interest_payment']);

function normalizeType(type: string | null | undefined) {
    return String(type ?? '')
        .trim()
        .toLowerCase()
        .replace(/[\s-]+/g, '_');
}

function getIncomeType(type: string): IncomeType | null {
    if (DIVIDEND_TYPES.has(type)) {
        return 'dividend';
    }

    if (INTEREST_TYPES.has(type)) {
        return 'interest';
    }

    return null;
}

function getPeriodLabel(date: string, grouping: IncomeGrouping) {
    const year = date.substring(0, 4);
    const month = Number(date.substring(5, 7));

    if (grouping === 'year') {
        return { label: year, sortKey: year };
    }

    if (grouping === 'quarter') {
        const quarter = Math.floor((month - 1) / 3) + 1;
        return {
            label: `${year} Q${quarter}`,
            sortKey: `${year}-${String((quarter - 1) * 3 + 1).padStart(2, '0')}`,
        };
    }

    return { label: date.substring(0, 7), sortKey: date.substring(0, 7) };
}

export function processIncomeTransactions(transactions: Transaction[]): IncomeAnalysisResult {
    const records: IncomeRecord[] = [];

    transactions.forEach((transaction, index) => {
        const type = getIncomeType(normalizeType(transaction.type));
        const rawAmount = Number(transaction.amount);
        const date = getTransactionDate(transaction);
        const amount = getNetAmount(transaction);

        if (!type || !Number.isFinite(rawAmount) || rawAmount === 0 || amount === 0 || date.length < 7) {
            return;
        }

        records.push({
            id: `${date}-${type}-${index}`,
            date,
            month: date.substring(0, 7),
            type,
            label: type === 'dividend' ? 'Dividend' : 'Interest',
            amount,
            grossAmount: Math.abs(rawAmount),
            tax: getTaxAmount(transaction),
            fee: getFeeAmount(transaction),
            asset: transaction.name || transaction.symbol || '-'
        });
    });

    records.sort((a, b) => a.date.localeCompare(b.date));

    const totalDividend = records
        .filter(record => record.type === 'dividend')
        .reduce((sum, record) => sum + record.amount, 0);
    const totalInterest = records
        .filter(record => record.type === 'interest')
        .reduce((sum, record) => sum + record.amount, 0);

    return {
        records,
        totalDividend,
        totalInterest,
        totalIncome: totalDividend + totalInterest
    };
}

/** Groups income records by period with optional date-range filtering. */
export function buildIncomeChartData(
    records: IncomeRecord[],
    grouping: IncomeGrouping,
    dateFrom: string,
    dateTo: string,
    showDividends: boolean,
    showInterest: boolean,
): IncomeChartRow[] {
    const grouped = records
        .filter(record => (!dateFrom || record.date >= dateFrom) && (!dateTo || record.date <= dateTo))
        .reduce((map, record) => {
            const period = getPeriodLabel(record.date, grouping);
            let row = map[period.label];

            if (!row) {
                row = {
                    month: period.label,
                    sortKey: period.sortKey,
                    dividend: 0,
                    interest: 0,
                    total: 0,
                    visibleTotal: 0,
                };
                map[period.label] = row;
            }

            if (record.type === 'dividend') {
                row.dividend += record.amount;
            } else {
                row.interest += record.amount;
            }
            row.total += record.amount;
            return map;
        }, {} as Record<string, IncomeChartRow>);

    return Object.values(grouped)
        .sort((a, b) => a.sortKey.localeCompare(b.sortKey))
        .map(row => ({
            ...row,
            visibleTotal: (showDividends ? row.dividend : 0) + (showInterest ? row.interest : 0),
        }));
}
