import { useState } from 'react';
import type { ExpenseRecord } from '../../logic/cash';
import { formatEuro } from '../../logic/format';
import { t } from '../../i18n/config';
import { withAlphaSuffix } from '../../theme/cssVars';

interface Props {
    expenses: ExpenseRecord[];
}

export default function ExpenseHistoryTable({ expenses }: Props) {
    const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});

    const handleImageError = (id: string) => {
        setImageErrors(prev => ({ ...prev, [id]: true }));
    };

    return (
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
                                <td className="amount-cell">{formatEuro(exp.amount)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
