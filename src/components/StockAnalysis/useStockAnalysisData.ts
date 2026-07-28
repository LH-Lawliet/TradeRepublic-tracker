import { useState, useMemo, useEffect } from 'react';
import type { Position, Transaction, PortfolioChartPoint, YearlyRoiData } from '../../logic/types';
import { buildPortfolioHistory } from '../../logic/portfolio';
import { buildSymbolMaps } from '../../logic/chartData';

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

    const categories = useMemo(
        () => Array.from(new Set(positions.map(p => p.Account))),
        [positions],
    );

    const filteredAndSortedPositions = useMemo(() => {
        const result = filter === 'ALL' ? positions : positions.filter(p => p.Account === filter);
        return [...result].sort((a, b) =>
            sortOrder === 'desc' ? b.TotalValue - a.TotalValue : a.TotalValue - b.TotalValue
        );
    }, [positions, filter, sortOrder]);

    const totalValue = filteredAndSortedPositions.reduce((sum, p) => sum + p.TotalValue, 0);
    const { activeSymbols, symbolNames } = useMemo(
        () => buildSymbolMaps(filteredAndSortedPositions),
        [filteredAndSortedPositions],
    );

    // Rebuild history when positions, transactions, or market-data mode change — not on chart view toggles.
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
        filter, setFilter, sortOrder, setSortOrder,
        chartMode, setChartMode, isMerged, setIsMerged, isStacked, setIsStacked,
        chartData, yearlyRois, xirr, cashBalance, isChartLoading,
        categories, filteredAndSortedPositions, totalValue, activeSymbols, symbolNames,
    };
}
