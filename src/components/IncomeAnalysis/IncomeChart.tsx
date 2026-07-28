import { memo } from 'react';
import {
    ResponsiveContainer,
    ComposedChart,
    Bar,
    Line,
    XAxis,
    YAxis,
    Tooltip,
    Legend,
    LabelList,
} from 'recharts';
import type { IncomeChartRow } from '../../logic/income';
import { formatEuro } from '../../logic/format';
import { t } from '../../i18n/config';
import { axisTickStyle, chartTheme, legendWrapperStyle } from '../../theme/cssVars';
import { CHART_MARGIN } from '../../theme/charts';
import IncomeTooltip from './IncomeTooltip';

interface Props {
    data: IncomeChartRow[];
    showDividends: boolean;
    showInterest: boolean;
}

function IncomeChart({ data, showDividends, showInterest }: Props) {
    return (
        <div className="income-chart-wrapper">
            <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={data} margin={CHART_MARGIN}>
                    <XAxis
                        dataKey="month"
                        stroke={chartTheme.axisStroke()}
                        tick={axisTickStyle()}
                    />
                    <YAxis
                        stroke={chartTheme.axisStroke()}
                        tick={axisTickStyle()}
                        tickFormatter={(value) => formatEuro(Number(value), 0)}
                    />
                    <Tooltip content={<IncomeTooltip />} />
                    <Legend wrapperStyle={legendWrapperStyle()} />
                    {/* Keep both bars mounted to avoid Recharts stack re-layout on series toggle. */}
                    <Bar
                        dataKey="dividend"
                        name={t('dividends')}
                        stackId="income"
                        fill={chartTheme.positive()}
                        hide={!showDividends}
                        isAnimationActive={false}
                    />
                    <Bar
                        dataKey="interest"
                        name={t('interest')}
                        stackId="income"
                        fill={chartTheme.info()}
                        hide={!showInterest}
                        isAnimationActive={false}
                    />
                    <Line
                        dataKey="visibleTotal"
                        type="monotone"
                        stroke={chartTheme.transparent}
                        dot={false}
                        activeDot={false}
                        legendType="none"
                    >
                        <LabelList
                            dataKey="visibleTotal"
                            position="top"
                            fill={chartTheme.tickFill()}
                            fontSize={chartTheme.tickFontSize()}
                            formatter={(value: unknown) => {
                                const total = Number(value);
                                return total > 0 ? formatEuro(total) : '';
                            }}
                        />
                    </Line>
                </ComposedChart>
            </ResponsiveContainer>
        </div>
    );
}

export default memo(IncomeChart);
