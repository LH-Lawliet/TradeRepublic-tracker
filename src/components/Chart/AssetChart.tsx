import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, ReferenceDot } from 'recharts';
import type { ChartPoint, RoiRecord } from '../../logic/types';
import { formatEuro } from '../../logic/format';
import { t } from '../../i18n/config';
import {
    axisTickStyle,
    chartTheme,
    tooltipContentStyle,
    tooltipItemStyle,
} from '../../theme/cssVars';
import {
    CHART_DOT_RADIUS,
    CHART_MIN_TICK_GAP,
    CHART_PRICE_PADDING_MAX,
    CHART_PRICE_PADDING_MIN,
    CHART_STROKE_WIDTH,
    TRANSACTION_TYPE_BUY,
} from '../../theme/charts';

interface Props {
    data: ChartPoint[];
    trades: RoiRecord[];
}

export default function AssetChart({ data, trades }: Props) {
    if (data.length === 0) return <p>{t('no_chart_data')}</p>;

    // Finding bounds to make the chart scale nicely
    const minPrice = Math.min(...data.map(d => d.price)) * CHART_PRICE_PADDING_MIN;
    const maxPrice = Math.max(...data.map(d => d.price)) * CHART_PRICE_PADDING_MAX;

    return (
        <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
                <XAxis
                    dataKey="date"
                    stroke={chartTheme.axisStroke()}
                    tick={axisTickStyle()}
                    minTickGap={CHART_MIN_TICK_GAP}
                />
                <YAxis
                    domain={[minPrice, maxPrice]}
                    stroke={chartTheme.axisStroke()}
                    tick={axisTickStyle()}
                    tickFormatter={(val) => formatEuro(val, 0)}
                />
                <Tooltip
                    contentStyle={tooltipContentStyle()}
                    itemStyle={tooltipItemStyle()}
                />
                <Line
                    type="monotone"
                    dataKey="price"
                    stroke={chartTheme.accentLine()}
                    strokeWidth={CHART_STROKE_WIDTH}
                    dot={false}
                />

                {/* Overlay Trade Execution points */}
                {trades.map((trade, idx) => (
                    <ReferenceDot
                        key={idx}
                        x={trade.Date}
                        y={trade.BuyPrice}
                        r={CHART_DOT_RADIUS}
                        fill={trade.Type.includes(TRANSACTION_TYPE_BUY) ? chartTheme.positive() : chartTheme.negative()}
                        stroke="none"
                    />
                ))}
            </LineChart>
        </ResponsiveContainer>
    );
}
