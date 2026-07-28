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
import { chartTheme, legendWrapperStyle } from '../../theme/cssVars';

interface Props {
    data: CategoryPieSlice[];
}

export default function ExpenseCategoryPie({ data }: Props) {
    return (
        <div className="chart-section">
            <h3>{t('lifelong_category_expenses')}</h3>
            <div className="chart-wrapper">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={data}
                            labelLine={true}
                            label={({ name, percent }) => `${name} ${(percent! * 100).toFixed(0)}%`}
                            fill={chartTheme.fallback()}
                            dataKey="value"
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Pie>
                        <Tooltip formatter={(value: any) => formatEuroValue(value)} />
                        <Legend wrapperStyle={legendWrapperStyle()} />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
