import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend,
} from 'recharts';
import type { CategoryPieSlice } from '../../logic/cash';
import { formatEuroValue } from '../../logic/format';
import { t } from '../../i18n/config';
import { chartTheme, legendWrapperStyle, tooltipContentStyle, tooltipItemStyle } from '../../theme/cssVars';
import {
    PIE_CASH_INNER_RADIUS,
    PIE_CASH_OUTER_RADIUS,
    PIE_PADDING_ANGLE,
} from '../../theme/charts';
import OutsidePieLabel from '../charts/OutsidePieLabel';

interface Props {
    data: CategoryPieSlice[];
}

export default function ExpenseCategoryPie({ data }: Props) {
    return (
        <div className="chart-section pie-chart-section">
            <h3>{t('lifelong_category_expenses')}</h3>
            <div className="chart-wrapper">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={data}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius={PIE_CASH_INNER_RADIUS}
                            outerRadius={PIE_CASH_OUTER_RADIUS}
                            paddingAngle={PIE_PADDING_ANGLE}
                            label={OutsidePieLabel}
                            labelLine={false}
                            fill={chartTheme.fallback()}
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Pie>
                        <Tooltip
                            contentStyle={tooltipContentStyle()}
                            itemStyle={tooltipItemStyle()}
                            formatter={(value: any) => formatEuroValue(value)}
                        />
                        <Legend wrapperStyle={legendWrapperStyle()} />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
