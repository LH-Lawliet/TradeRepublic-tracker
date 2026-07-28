import type { Transaction } from './types';
import { getFeeAmount, getNetAmount, getTaxAmount, isIncomeTransaction, normalizeTransactionType } from './finance';
import { getCategoryFromMcc, getCategoryLogo } from './mcc';
import { getTransactionDate } from './transactions';
import { CATEGORY_COLORS, CATEGORY_FALLBACK_COLOR, CASH_MOVEMENT_COLORS } from '../theme/categoryColors';
import { MONTH_TOP_EXPENSES_COUNT, PIE_GROUP_OTHER_PERCENT } from '../theme/charts';

export interface ExpenseRecord {
    id: string;
    date: string;
    merchant: string;
    amount: number;
    category: string;
    color: string;
    logoUrl: string;
}

export interface MonthlyExpenseChartData {
    month: string;
    total: number;
    [category: string]: string | number;
}

export interface CashMovementRecord {
    id: string;
    date: string;
    label: string;
    category: string;
    amount: number;
    color: string;
}

export interface CashBalancePoint {
    date: string;
    balance: number;
}

function getSignedCashAmount(tx: Transaction): number {
    const rawAmount = Number(tx.amount);
    if (!Number.isFinite(rawAmount) || rawAmount === 0) {
        return 0;
    }

    const deductions = getTaxAmount(tx) + getFeeAmount(tx);
    if (isIncomeTransaction(tx)) {
        return getNetAmount(tx);
    }

    if (rawAmount > 0) {
        return Math.max(0, rawAmount - deductions);
    }

    return rawAmount - deductions;
}

function isSecurityTransaction(tx: Transaction): boolean {
    const type = normalizeTransactionType(tx.type);
    return Boolean(tx.symbol && tx.shares) ||
        type.includes('BUY') ||
        type.includes('SELL') ||
        type.includes('SPLIT') ||
        type.includes('MERGER') ||
        type.includes('FUSION') ||
        type.includes('REDEMPTION') ||
        type.includes('TILGUNG') ||
        type.includes('MATURITY');
}

function classifyCashMovement(tx: Transaction, amount: number): { category: string; color: string } {
    const type = normalizeTransactionType(tx.type);

    if (isIncomeTransaction(tx)) {
        return { category: 'Interest & Dividends', color: CASH_MOVEMENT_COLORS.income };
    }

    if (type.includes('TRANSFER') || type.includes('INBOUND') || type.includes('CUSTOMER') || type.includes('MANUAL_CASH')) {
        return amount >= 0
            ? { category: 'Deposits', color: CASH_MOVEMENT_COLORS.deposit }
            : { category: 'Withdrawals', color: CASH_MOVEMENT_COLORS.withdrawal };
    }

    if (type.includes('FEE') || type.includes('TAX')) {
        return { category: 'Fees & Taxes', color: CASH_MOVEMENT_COLORS.fee };
    }

    if (tx.mcc_code) {
        const category = getCategoryFromMcc(tx.mcc_code);
        return { category: category.label, color: category.color };
    }

    return amount >= 0
        ? { category: 'Other Income', color: CASH_MOVEMENT_COLORS.otherIncome }
        : { category: 'Other Outflows', color: CASH_MOVEMENT_COLORS.otherOutflow };
}

export function processCashTransactions(transactions: Transaction[]) {
    const expenseTxs = transactions.filter(t =>
        t.category === 'CASH' &&
        ['CARD_TRANSACTION', 'CARD_TRANSACTION_INTERNATIONAL', 'TRANSFER_DIRECT_DEBIT_INBOUND'].includes(t.type) &&
        t.amount !== null && t.amount < 0
    );

    const expenses: ExpenseRecord[] = expenseTxs.map((t, index) => {
        const merchantName = t.name || 'Unknown';
        const catInfo = getCategoryFromMcc(t.mcc_code);
        const logoUrl = getCategoryLogo(catInfo.label);

        return {
            id: `${getTransactionDate(t)}-${merchantName.replace(/\s+/g, '-')}-${index}`,
            date: getTransactionDate(t),
            merchant: merchantName,
            amount: Math.abs(Number(t.amount)),
            category: catInfo.label,
            color: catInfo.color,
            logoUrl
        };
    });

    expenses.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const monthlyMap: Record<string, MonthlyExpenseChartData> = {};

    expenses.forEach(exp => {
        const month = exp.date.substring(0, 7);
        if (!monthlyMap[month]) {
            monthlyMap[month] = { month, total: 0 };
        }
        monthlyMap[month].total += exp.amount;
        monthlyMap[month][exp.category] = ((monthlyMap[month][exp.category] as number) || 0) + exp.amount;
    });

    const chartData = Object.values(monthlyMap).sort((a, b) => a.month.localeCompare(b.month));
    const uniqueCategories = Array.from(new Set(expenses.map(e => e.category)));

    const cashEffects = transactions
        .map((tx, index) => ({
            tx,
            index,
            date: getTransactionDate(tx),
            amount: getSignedCashAmount(tx)
        }))
        .filter(entry => entry.date && entry.amount !== 0)
        .sort((a, b) => a.date.localeCompare(b.date) || a.index - b.index);

    let runningBalance = 0;
    const dailyBalances: Record<string, number> = {};

    cashEffects.forEach(entry => {
        runningBalance += entry.amount;
        dailyBalances[entry.date] = runningBalance;
    });

    const cashBalanceData: CashBalancePoint[] = Object.entries(dailyBalances)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, balance]) => ({ date, balance }));

    const cashMovements: CashMovementRecord[] = cashEffects
        .filter(entry => !isSecurityTransaction(entry.tx))
        .map(entry => {
            const movement = classifyCashMovement(entry.tx, entry.amount);
            return {
                id: `${entry.date}-${entry.index}`,
                date: entry.date,
                label: entry.tx.name || entry.tx.type || 'Cash movement',
                category: movement.category,
                amount: entry.amount,
                color: movement.color
            };
        })
        .sort((a, b) => b.date.localeCompare(a.date));

    const currentCashBalance = cashBalanceData[cashBalanceData.length - 1]?.balance ?? 0;

    return { expenses, chartData, uniqueCategories, cashMovements, cashBalanceData, currentCashBalance };
}

/** Totals per category, sorted highest spend first. */
export function sortCategoriesBySpend(
    expenses: ExpenseRecord[],
    uniqueCategories: string[],
): { categoryTotals: Record<string, number>; sortedCategories: string[] } {
    const categoryTotals = expenses.reduce((acc, exp) => {
        acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
        return acc;
    }, {} as Record<string, number>);

    const sortedCategories = [...uniqueCategories].sort(
        (a, b) => (categoryTotals[b] || 0) - (categoryTotals[a] || 0)
    );

    return { categoryTotals, sortedCategories };
}

/** Adds a monthTotal field used by the stacked bar top labels. */
export function withMonthTotals(
    chartData: MonthlyExpenseChartData[],
    sortedCategories: string[],
): MonthlyExpenseChartData[] {
    return chartData.map(monthData => {
        const monthTotal = sortedCategories.reduce(
            (sum, cat) => sum + (Number(monthData[cat]) || 0),
            0
        );
        return { ...monthData, monthTotal };
    });
}

export interface MonthlyExpenseSummary {
    month: string;
    totalExpense: number;
    totalIncoming: number;
    totalInvestmentIncome: number;
    totalInvestmentExpense: number;
    topExpenses: ExpenseRecord[];
    expenses: ExpenseRecord[];
}

export type ExpenseSortKey = 'date' | 'amount';

function getInvestmentByMonth(transactions: Transaction[]): Record<string, { income: number; expense: number }> {
    const byMonth: Record<string, { income: number; expense: number }> = {};

    for (const tx of transactions) {
        if (!isSecurityTransaction(tx)) {
            continue;
        }
        const date = getTransactionDate(tx);
        if (!date) {
            continue;
        }
        const amount = getSignedCashAmount(tx);
        if (amount === 0) {
            continue;
        }

        const month = date.substring(0, 7);
        if (!byMonth[month]) {
            byMonth[month] = { income: 0, expense: 0 };
        }
        if (amount > 0) {
            byMonth[month].income += amount;
        } else {
            byMonth[month].expense += Math.abs(amount);
        }
    }

    return byMonth;
}

/** Per-month expense totals, incoming cash, and top expenses for overview cards. */
export function buildMonthlySummaries(
    expenses: ExpenseRecord[],
    cashMovements: CashMovementRecord[],
    transactions: Transaction[],
): MonthlyExpenseSummary[] {
    const byMonth: Record<string, ExpenseRecord[]> = {};

    for (const exp of expenses) {
        const month = exp.date.substring(0, 7);
        if (!byMonth[month]) {
            byMonth[month] = [];
        }
        byMonth[month].push(exp);
    }

    const incomingByMonth: Record<string, number> = {};
    for (const mov of cashMovements) {
        if (mov.amount <= 0) {
            continue;
        }
        const month = mov.date.substring(0, 7);
        incomingByMonth[month] = (incomingByMonth[month] || 0) + mov.amount;
    }

    const investmentByMonth = getInvestmentByMonth(transactions);

    const months = new Set([
        ...Object.keys(byMonth),
        ...Object.keys(incomingByMonth),
        ...Object.keys(investmentByMonth),
    ]);

    return [...months]
        .sort((a, b) => b.localeCompare(a))
        .map(month => {
            const monthExpenses = byMonth[month] || [];
            const totalExpense = monthExpenses.reduce((sum, e) => sum + e.amount, 0);
            const topExpenses = [...monthExpenses]
                .sort((a, b) => b.amount - a.amount || b.date.localeCompare(a.date))
                .slice(0, MONTH_TOP_EXPENSES_COUNT);
            const investment = investmentByMonth[month];

            return {
                month,
                totalExpense,
                totalIncoming: incomingByMonth[month] || 0,
                totalInvestmentIncome: investment?.income ?? 0,
                totalInvestmentExpense: investment?.expense ?? 0,
                topExpenses,
                expenses: monthExpenses.sort((a, b) => b.date.localeCompare(a.date)),
            };
        });
}

/** Sort expenses by date (newest first) or amount (highest first). */
export function sortExpenses(expenses: ExpenseRecord[], sortBy: ExpenseSortKey): ExpenseRecord[] {
    const sorted = [...expenses];
    if (sortBy === 'amount') {
        return sorted.sort((a, b) => b.amount - a.amount || b.date.localeCompare(a.date));
    }
    return sorted.sort((a, b) => b.date.localeCompare(a.date));
}

export interface CategoryPieSlice {
    name: string;
    value: number;
    color: string;
    /** Categories merged into this slice (used for Other tooltips). */
    grouped?: CategoryPieSlice[];
}

/** Format data specifically for the lifelong Pie Chart; tiny slices merge into Other. */
export function buildCategoryPieData(
    sortedCategories: string[],
    categoryTotals: Record<string, number>,
    getCategoryColor: (category: string) => string,
): CategoryPieSlice[] {
    const slices = sortedCategories
        .map(category => ({
            name: category,
            value: categoryTotals[category] || 0,
            color: getCategoryColor(category),
        }))
        .filter(data => data.value > 0);

    const total = slices.reduce((sum, slice) => sum + slice.value, 0);
    if (total <= 0) return [];

    const major: CategoryPieSlice[] = [];
    const minor: CategoryPieSlice[] = [];

    for (const slice of slices) {
        if (slice.name === 'Other' || slice.value / total < PIE_GROUP_OTHER_PERCENT) {
            minor.push(slice);
        } else {
            major.push(slice);
        }
    }

    const loneMinor = minor.length === 1 ? minor[0] : undefined;
    if (loneMinor && loneMinor.name !== 'Other') {
        major.push(loneMinor);
    } else if (minor.length > 0) {
        const grouped = [...minor].sort((a, b) => b.value - a.value);
        major.push({
            name: 'Other',
            value: grouped.reduce((sum, slice) => sum + slice.value, 0),
            color: grouped.find(slice => slice.name === 'Other')?.color
                ?? CATEGORY_COLORS.Other
                ?? CATEGORY_FALLBACK_COLOR,
            grouped,
        });
    }

    return major;
}
