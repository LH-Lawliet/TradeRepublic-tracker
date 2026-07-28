import { useState, useMemo, useEffect } from 'react';
import type { Position, Transaction, PortfolioChartPoint, YearlyRoiData } from '../../logic/types';
import { buildPortfolioHistory } from '../../logic/portfolio';

export function useStockAnalysisData(positions: Position[], transactions: Transaction[]) {
    const [filter, setFilter] = useState<string>('ALL');
    const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

    // Chart States
    const [chartMode, setChartMode] = useState<'ABSOLUTE' | 'RELATIVE'>('ABSOLUTE');
    const [isMerged, setIsMerged] = useState<boolean>(true);
    const [isStacked, setIsStacked] = useState<boolean>(false);
    const [chartData, setChartData] = useState<PortfolioChartPoint[]>([]);
    const [yearlyRois, setYearlyRois] = useState<YearlyRoiData[]>([]);
    const [isChartLoading, setIsChartLoading] = useState(false);

    const categories = useMemo(() => {
        const cats = new Set(positions.map(p => p.Account));
        return Array.from(cats);
    }, [positions]);

    const filteredAndSortedPositions = useMemo(() => {
        // Filter
        let result = positions;
        if (filter !== 'ALL') {
            result = positions.filter(p => p.Account === filter);
        }

        // Sort (using spread syntax [...] to avoid mutating the original array)
        return [...result].sort((a, b) => {
            if (sortOrder === 'desc') return b.TotalValue - a.TotalValue;
            return a.TotalValue - b.TotalValue;
        });
    }, [positions, filter, sortOrder]);

    const totalValue = filteredAndSortedPositions.reduce((sum, p) => sum + p.TotalValue, 0);

    // extract symbols for the chart
    const activeSymbols = useMemo(() => {
        const uniqueSymbols = new Set(
            filteredAndSortedPositions.map(p => p.Symbol).filter(s => s !== '-')
        );
        return Array.from(uniqueSymbols);
    }, [filteredAndSortedPositions]);

    // Create a mapping of Symbol (ISIN) to actual stock Name for the tooltip
    const symbolNames = useMemo(() => {
        const map: Record<string, string> = {};
        filteredAndSortedPositions.forEach(p => {
            if (p.Symbol !== '-') {
                map[p.Symbol] = p.Name;
            }
        });
        return map;
    }, [filteredAndSortedPositions]);

    // Rebuild the chart whenever the user changes the filter
    useEffect(() => {
        let isMounted = true;
        async function loadChartData() {
            setIsChartLoading(true);
            const { history, yearlyRois } = await buildPortfolioHistory(
                filteredAndSortedPositions,
                transactions,
            );
            if (isMounted) {
                setChartData(history);
                setYearlyRois(yearlyRois);
                setIsChartLoading(false);
            }
        }
        loadChartData();
        return () => { isMounted = false; };
    }, [filteredAndSortedPositions, transactions]);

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
        isChartLoading,
        categories,
        filteredAndSortedPositions,
        totalValue,
        activeSymbols,
        symbolNames,
    };
}
