import { useEffect, useState } from 'react';
import type { Position, Transaction, ChartPoint, RoiRecord } from '../../logic/types';
import { fetchYahooChart } from '../../logic/api';
import { calculateAssetROI, generateFallbackChart } from '../../logic/finance';
import { formatEuro } from '../../logic/format';
import { t } from '../../i18n/config';
import AssetChart from '../Chart/AssetChart';
import RoiHistoryTable from './RoiHistoryTable';
import './PositionDetail.css';

interface Props {
    position: Position;
    transactions: Transaction[];
    onBack: () => void;
    useExternalMarketData: boolean;
}

export default function PositionDetail({ position, transactions, onBack, useExternalMarketData }: Props) {
    const [chartData, setChartData] = useState<ChartPoint[]>([]);
    const [roiData, setRoiData] = useState<RoiRecord[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadData() {
            setLoading(true);

            // 1. Identify the oldest transaction date to set our chart boundary
            let earliestTransactionDate: string | undefined = undefined;
            if (transactions && transactions.length > 0) {
                // Fixed TS Error with optional chaining on transactions[0]?.date
                earliestTransactionDate = transactions.reduce((earliest, current) => {
                    return current.date < earliest ? current.date : earliest;
                }, transactions[0]?.date as string);
            }

            // 2. Fetch chart data spanning from that historical boundary to today
            let history = useExternalMarketData
                ? await fetchYahooChart(position.Symbol, earliestTransactionDate, { useExternalMarketData })
                : [];

            if (history.length === 0 && earliestTransactionDate) {
                history = generateFallbackChart(position.Symbol, transactions, earliestTransactionDate);
            }

            setChartData(history);

            // 3. Calculate ROI
            const roi = calculateAssetROI(transactions, position.Symbol, position.Price);
            setRoiData(roi);

            setLoading(false);
        }
        loadData();
    }, [position, transactions, useExternalMarketData]);

    return (
        <div className="detail-container">
            <button className="back-btn" onClick={onBack}>&larr; {t('back_to_analysis')}</button>

            <header className="detail-header">
                <h2>{position.Name} ({position.Symbol})</h2>
                <div className="stats">
                    <span>{t('total_value')}: {formatEuro(position.TotalValue)}</span>
                </div>
            </header>

            <div className="chart-section">
                {loading ? <p>{t('loading_chart')}</p> : <AssetChart data={chartData} trades={roiData} />}
            </div>

            <RoiHistoryTable roiData={roiData} />
        </div>
    );
}
