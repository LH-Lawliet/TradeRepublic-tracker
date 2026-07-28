import type { Transaction } from './types';

/** Normalizes a transaction date to YYYY-MM-DD (handles datetime strings). */
export function getTransactionDate(tx: Transaction): string {
    return String(tx.date || tx.datetime || '').split('T')[0] || '';
}
