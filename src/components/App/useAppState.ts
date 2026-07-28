import { useState } from 'react';
import type { Transaction, Position } from '../../logic/types';
import { fetchLivePrices } from '../../logic/api';
import { parseCsvFile } from '../../logic/parser';
import { calculatePositions as calcPosSync } from '../../logic/finance';

export type ViewState = 'UPLOAD' | 'TRANSACTIONS' | 'ANALYSIS' | 'DETAIL' | 'CASH' | 'CASH_MONTH' | 'INCOME';

const MARKET_DATA_STORAGE_KEY = 'tr-analyzer-online-market-data-enabled';

function getInitialMarketDataPreference() {
    if (typeof window === 'undefined') {
        return false;
    }

    return window.localStorage.getItem(MARKET_DATA_STORAGE_KEY) === 'true';
}

function findMatchingPosition(positions: Position[], selected: Position | null) {
    if (!selected) {
        return null;
    }

    return positions.find(pos =>
        pos.Symbol === selected.Symbol &&
        pos.Name === selected.Name &&
        pos.Account === selected.Account
    ) ?? selected;
}

export function useAppState() {
    const [view, setView] = useState<ViewState>('UPLOAD');
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [positions, setPositions] = useState<Position[]>([]);
    const [selectedPos, setSelectedPos] = useState<Position | null>(null);
    const [selectedMonth, setSelectedMonth] = useState<string | null>(null);
    const [useExternalMarketData, setUseExternalMarketData] = useState(getInitialMarketDataPreference);

    const handleUpload = async (file: File) => {
        const data = await parseCsvFile(file);
        setTransactions(data);
        setPositions([]);
        setSelectedPos(null);
        setSelectedMonth(null);
        setView('TRANSACTIONS');
    };

    const handleAnalyze = async () => {
        const basePositions = calcPosSync(transactions);
        setView('ANALYSIS');

        if (useExternalMarketData) {
            const enriched = await fetchLivePrices(basePositions, { useExternalMarketData });
            setPositions([...enriched]);
        } else {
            setPositions(basePositions);
        }
    };

    const handleSelectPosition = (pos: Position) => {
        setSelectedPos(pos);
        setView('DETAIL');
    };

    const handleSelectMonth = (month: string) => {
        setSelectedMonth(month);
        setView('CASH_MONTH');
    };

    const handleMarketDataToggle = async (enabled: boolean) => {
        setUseExternalMarketData(enabled);
        window.localStorage.setItem(MARKET_DATA_STORAGE_KEY, String(enabled));

        if (transactions.length === 0 || positions.length === 0) {
            return;
        }

        const basePositions = calcPosSync(transactions);
        setSelectedPos(findMatchingPosition(basePositions, selectedPos));

        if (enabled) {
            const enriched = await fetchLivePrices(basePositions, { useExternalMarketData: true });
            setPositions([...enriched]);
            setSelectedPos(findMatchingPosition(enriched, selectedPos));
        } else {
            setPositions(basePositions);
        }
    };

    return {
        view,
        setView,
        transactions,
        positions,
        selectedPos,
        selectedMonth,
        useExternalMarketData,
        handleUpload,
        handleAnalyze,
        handleSelectPosition,
        handleSelectMonth,
        handleMarketDataToggle,
    };
}
