import {
    ResponsiveContainer,
    ComposedChart,
    Line,
    XAxis,
    YAxis,
    Tooltip,
} from 'recharts';
import type { CashBalancePoint } from '../../logic/cash';
import { formatEuro, formatEuroValue } from '../../logic/format';
import { t } from '../../i18n/config';
import { axisTickStyle, chartTheme } from '../../theme/cssVars';
import { CHART_MARGIN, CHART_MIN_TICK_GAP_WIDE, CHART_DOT_RADIUS, CHART_STROKE_WIDTH } from '../../theme/charts';

interface Props {
    data: CashBalancePoint[];
}

export default function CashBalanceChart({ data }: Props) {
    if (data.length === 0) {
        return <p className="cash-empty">{t('no_chart_data')}</p>;
    }

    return (
        <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={data} margin={CHART_MARGIN}>
                    <XAxis
                        dataKey="date"
                        stroke={chartTheme.axisStroke()}
                        tick={axisTickStyle()}
                        minTickGap={CHART_MIN_TICK_GAP_WIDE}
                    />
                    <YAxis
                        stroke={chartTheme.axisStroke()}
                        tick={axisTickStyle()}
                        tickFormatter={(value) => formatEuro(Number(value), 0)}
                    />
                    <Tooltip formatter={(value: unknown) => formatEuroValue(value)} />
                    <Line
                        type="monotone"
                        dataKey="balance"
                        name={t('cash_balance')}
                        stroke={chartTheme.accentLine()}
                        strokeWidth={CHART_STROKE_WIDTH}
                        dot={false}
                        activeDot={{ r: CHART_DOT_RADIUS }}
                    />
                </ComposedChart>
            </ResponsiveContainer>
        </div>
    );
}
