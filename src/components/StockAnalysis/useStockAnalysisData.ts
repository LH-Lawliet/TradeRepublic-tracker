import { useState, useMemo, useEffect } from 'react';
import type { Position, Transaction, PortfolioChartPoint, YearlyRoiData, RoiMethod } from '../../logic/types';
import { buildPortfolioHistory } from '../../logic/portfolio';
import { buildSymbolMaps } from '../../logic/chartData';
import { isOpenPosition, isSoldPosition } from '../../logic/finance';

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
    const [roiMethod, setRoiMethod] = useState<RoiMethod>('intrayear');
    const [chartData, setChartData] = useState<PortfolioChartPoint[]>([]);
    const [yearlyRoisByMethod, setYearlyRoisByMethod] = useState<Record<RoiMethod, YearlyRoiData[]>>({
        intrayear: [],
        year_start: [],
        xirr: [],
    });
    const [xirr, setXirr] = useState<number | null>(null);
    const [cashBalance, setCashBalance] = useState<number | null>(null);
    const [isChartLoading, setIsChartLoading] = useState(false);

    const categories = useMemo(
        () => Array.from(new Set(positions.map(p => p.Account))),
        [positions],
    );

    const filteredPositions = useMemo(() => {
        return filter === 'ALL' ? positions : positions.filter(p => p.Account === filter);
    }, [positions, filter]);

    const openPositions = useMemo(() => {
        const result = filteredPositions.filter(isOpenPosition);
        return [...result].sort((a, b) =>
            sortOrder === 'desc' ? b.TotalValue - a.TotalValue : a.TotalValue - b.TotalValue
        );
    }, [filteredPositions, sortOrder]);

    const soldPositions = useMemo(() => {
        const result = filteredPositions.filter(isSoldPosition);
        return [...result].sort((a, b) =>
            (b.LastExitDate || '').localeCompare(a.LastExitDate || '')
        );
    }, [filteredPositions]);

    const historyPositions = useMemo(
        () => [...openPositions, ...soldPositions],
        [openPositions, soldPositions],
    );

    const totalValue = openPositions.reduce((sum, p) => sum + p.TotalValue, 0);
    const { activeSymbols, symbolNames } = useMemo(
        () => buildSymbolMaps(openPositions),
        [openPositions],
    );

    const yearlyRois = yearlyRoisByMethod[roiMethod];

    useEffect(() => {
        let isMounted = true;
        async function loadChartData() {
            setIsChartLoading(true);
            const result = await buildPortfolioHistory(
                historyPositions,
                transactions,
                useExternalMarketData,
                filter,
            );
            if (isMounted) {
                setChartData(result.history);
                setYearlyRoisByMethod(result.yearlyRoisByMethod);
                setXirr(result.xirr ?? null);
                setCashBalance(result.cashBalance ?? null);
                setIsChartLoading(false);
            }
        }
        loadChartData();
        return () => { isMounted = false; };
    }, [historyPositions, transactions, useExternalMarketData, filter]);

    return {
        filter, setFilter, sortOrder, setSortOrder,
        chartMode, setChartMode, isMerged, setIsMerged, isStacked, setIsStacked,
        roiMethod, setRoiMethod,
        chartData, yearlyRois, xirr, cashBalance, isChartLoading,
        categories, openPositions, soldPositions, totalValue, activeSymbols, symbolNames,
    };
}
