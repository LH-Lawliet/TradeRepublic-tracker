import { useEffect, useState } from 'react';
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
    PieChart,
    Pie,
    Cell
} from 'recharts';
import type { Transaction } from '../../logic/types';
import { processCashTransactions, type ExpenseRecord, type MonthlyExpenseChartData } from '../../logic/cash';
import { t } from '../../i18n/config';
import {
    axisTickStyle,
    chartTheme,
    legendWrapperStyle,
    withAlphaSuffix,
} from '../../theme/cssVars';
import { CHART_MARGIN } from '../../theme/charts';
import './CashAnalysis.css';

interface Props {
    transactions: Transaction[];
}

export default function CashAnalysis({ transactions }: Props) {
    const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
    const [chartData, setChartData] = useState<MonthlyExpenseChartData[]>([]);
    const [uniqueCategories, setUniqueCategories] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});

    useEffect(() => {
        let isMounted = true;

        async function loadData() {
            setIsLoading(true);
            const data = await processCashTransactions(transactions);
            if (isMounted) {
                setExpenses(data.expenses);
                setChartData(data.chartData);
                setUniqueCategories(data.uniqueCategories);
                setIsLoading(false);
            }
        }

        loadData();
        return () => { isMounted = false; };
    }, [transactions]);

    const handleImageError = (id: string) => {
        setImageErrors(prev => ({ ...prev, [id]: true }));
    };

    if (isLoading) {
        return <div className="cash-container"><p>{t('cash_loading')}</p></div>;
    }

    if (expenses.length === 0) {
        return <div className="cash-container"><p>{t('cash_no_data')}</p></div>;
    }

    // Calculate total spent per category to determine sorting order
    const categoryTotals = expenses.reduce((acc, exp) => {
        acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
        return acc;
    }, {} as Record<string, number>);

    const sortedCategories = [...uniqueCategories].sort(
        (a, b) => (categoryTotals[b] || 0) - (categoryTotals[a] || 0)
    );

    // Calculate the total for each month to use for the top label
    const chartDataWithTotals = chartData.map(monthData => {
        const monthTotal = sortedCategories.reduce(
            (sum, cat) => sum + (Number(monthData[cat]) || 0),
            0
        );
        return { ...monthData, monthTotal };
    });

    // Find the color from the first expense that matches this category
    const getCategoryColor = (category: string) =>
        expenses.find(e => e.category === category)?.color || chartTheme.fallback();

    // Format data specifically for the lifelong Pie Chart
    const pieData = sortedCategories.map(category => ({
        name: category,
        value: categoryTotals[category],
        color: getCategoryColor(category),
    })).filter(data => data.value! > 0); // Exclude categories with 0 expense

    return (
        <div className="cash-container">
            <header className="cash-header">
                <h2>{t('expense_analysis')}</h2>
                <div className="stats">
                    {t('total_tracked')}: €{expenses.reduce((sum, e) => sum + e.amount, 0).toFixed(2)}
                </div>
            </header>

            <div className="chart-section">
                <h3>{t('monthly_spending')}</h3>
                <div className="chart-wrapper">
                    <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart
                            data={chartDataWithTotals}
                            margin={CHART_MARGIN}
                        >
                            <XAxis
                                dataKey="month"
                                stroke={chartTheme.axisStroke()}
                                tick={axisTickStyle()}
                            />
                            <YAxis
                                stroke={chartTheme.axisStroke()}
                                tick={axisTickStyle()}
                                tickFormatter={(val) => `€${val}`}
                            />
                            <Tooltip
                                shared={false}
                                formatter={(value: any) => `€${Number(value).toFixed(2)}`}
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
                                        return num > 0 ? `€${num.toFixed(2)}` : '';
                                    }}
                                />
                            </Line>
                        </ComposedChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="chart-section">
                <h3>{t('lifelong_category_expenses')}</h3>
                <div className="chart-wrapper">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={pieData}
                                labelLine={true}
                                label={({ name, percent }) => `${name} ${(percent! * 100).toFixed(0)}%`}
                                fill={chartTheme.fallback()}
                                dataKey="value"
                            >
                                {pieData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip formatter={(value: any) => `€${Number(value).toFixed(2)}`} />
                            <Legend wrapperStyle={legendWrapperStyle()} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="table-section">
                <h3>{t('trade_history')}</h3>
                <div className="table-scroll">
                    <table>
                        <thead>
                            <tr>
                                <th>{t('date')}</th>
                                <th>{t('merchant')}</th>
                                <th>{t('category')}</th>
                                <th>{t('amount')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {expenses.map((exp) => (
                                <tr key={exp.id}>
                                    <td>{exp.date}</td>
                                    <td className="merchant-cell">
                                        <div className="logo-container">
                                            {!imageErrors[exp.id] && exp.logoUrl ? (
                                                <img
                                                    src={exp.logoUrl}
                                                    alt="logo"
                                                    onError={() => handleImageError(exp.id)}
                                                />
                                            ) : (
                                                <div
                                                    className="logo-fallback"
                                                    style={{ backgroundColor: exp.color }}
                                                >
                                                    {exp.merchant.charAt(0).toUpperCase()}
                                                </div>
                                            )}
                                        </div>
                                        <span>{exp.merchant}</span>
                                    </td>
                                    <td>
                                        <span
                                            className="category-badge"
                                            style={{
                                                backgroundColor: withAlphaSuffix(exp.color),
                                                color: exp.color,
                                            }}
                                        >
                                            {exp.category}
                                        </span>
                                    </td>
                                    <td className="amount-cell">€{exp.amount.toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
