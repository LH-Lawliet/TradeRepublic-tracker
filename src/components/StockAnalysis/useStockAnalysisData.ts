import { useState, useMemo, useEffect } from 'react';
import type { Position, Transaction, PortfolioChartPoint, YearlyRoiData } from '../../logic/types';
import { buildPortfolioHistory } from '../../logic/portfolio';

export function useStockAnalysisData(
    positions: Position[],
    transactions: Transaction[],
    useExternalMarketData: boolean,
) {
    const [filter, setFilter] = useState<string>('ALL');
    const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

    const [chartMode, setChartMode] = useState<'ABSOLUTE' | 'RELATIVE'>('ABSOLUTE');
    const [isMerged, setIsMerged] = useState<boolean>(true);
    const [isStacked, setIsStacked] = useState<boolean>(false);
    const [chartData, setChartData] = useState<PortfolioChartPoint[]>([]);
    const [yearlyRois, setYearlyRois] = useState<YearlyRoiData[]>([]);
    const [xirr, setXirr] = useState<number | null>(null);
    const [cashBalance, setCashBalance] = useState<number | null>(null);
    const [isChartLoading, setIsChartLoading] = useState(false);

    const categories = useMemo(() => {
        const cats = new Set(positions.map(p => p.Account));
        return Array.from(cats);
    }, [positions]);

    const filteredAndSortedPositions = useMemo(() => {
        let result = positions;
        if (filter !== 'ALL') {
            result = positions.filter(p => p.Account === filter);
        }

        return [...result].sort((a, b) => {
            if (sortOrder === 'desc') return b.TotalValue - a.TotalValue;
            return a.TotalValue - b.TotalValue;
        });
    }, [positions, filter, sortOrder]);

    const totalValue = filteredAndSortedPositions.reduce((sum, p) => sum + p.TotalValue, 0);

    const activeSymbols = useMemo(() => {
        const uniqueSymbols = new Set(
            filteredAndSortedPositions.map(p => p.Symbol).filter(s => s !== '-')
        );
        return Array.from(uniqueSymbols);
    }, [filteredAndSortedPositions]);

    const symbolNames = useMemo(() => {
        const map: Record<string, string> = {};
        filteredAndSortedPositions.forEach(p => {
            if (p.Symbol !== '-') {
                map[p.Symbol] = p.Name;
            }
        });
        return map;
    }, [filteredAndSortedPositions]);

    useEffect(() => {
        let isMounted = true;
        async function loadChartData() {
            setIsChartLoading(true);
            const result = await buildPortfolioHistory(
                filteredAndSortedPositions,
                transactions,
                useExternalMarketData,
                filter,
            );
            if (isMounted) {
                setChartData(result.history);
                setYearlyRois(result.yearlyRois);
                setXirr(result.xirr ?? null);
                setCashBalance(result.cashBalance ?? null);
                setIsChartLoading(false);
            }
        }
        loadChartData();
        return () => { isMounted = false; };
    }, [filteredAndSortedPositions, transactions, useExternalMarketData, filter]);

    return {
        filter,
        setFilter,
        sortOrder,
        setSortOrder,
        chartMode,
        setChartMode,
        isMerged,
        setIsMerged,
        isStacked,
        setIsStacked,
        chartData,
        yearlyRois,
        xirr,
        cashBalance,
        isChartLoading,
        categories,
        filteredAndSortedPositions,
        totalValue,
        activeSymbols,
        symbolNames,
    };
}
