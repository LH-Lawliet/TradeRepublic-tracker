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
import type { MonthlyExpenseChartData } from '../../logic/cash';
import { formatEuro, formatEuroValue } from '../../logic/format';
import { t } from '../../i18n/config';
import {
    axisTickStyle,
    chartTheme,
    legendWrapperStyle,
} from '../../theme/cssVars';
import { CHART_MARGIN } from '../../theme/charts';

interface Props {
    data: MonthlyExpenseChartData[];
    sortedCategories: string[];
    getCategoryColor: (category: string) => string;
}

export default function MonthlySpendingChart({ data, sortedCategories, getCategoryColor }: Props) {
    return (
        <div className="chart-section">
            <h3>{t('monthly_spending')}</h3>
            <div className="chart-wrapper">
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
                            tickFormatter={(val) => formatEuro(Number(val), 0)}
                        />
                        <Tooltip
                            shared={false}
                            formatter={(value: any) => formatEuroValue(value)}
                        />
                        <Legend wrapperStyle={legendWrapperStyle()} />

                        {/* Render the stacked bars globally sorted */}
                        {sortedCategories.map((category) => (
                            <Bar
                                key={category}
                                dataKey={(row) => row[category] as number}
                                name={category}
                                stackId="a"
                                fill={getCategoryColor(category)}
                            />
                        ))}

                        {/* Invisible Line that floats at the top of the stack to hold the labels */}
                        <Line
                            dataKey="monthTotal"
                            type="monotone"
                            stroke={chartTheme.transparent}
                            dot={false}
                            activeDot={false}
                            legendType="none"
                        >
                            <LabelList
                                dataKey="monthTotal"
                                position="top"
                                fill={chartTheme.tickFill()}
                                fontSize={chartTheme.tickFontSize()}
                                formatter={(val: any) => {
                                    const num = Number(val);
                                    return num > 0 ? formatEuro(num) : '';
                                }}
                            />
                        </Line>
                    </ComposedChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
