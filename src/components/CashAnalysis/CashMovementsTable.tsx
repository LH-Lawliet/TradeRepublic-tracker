import type { CashMovementRecord } from '../../logic/cash';
import { formatEuro } from '../../logic/format';
import { t } from '../../i18n/config';
import { withAlphaSuffix } from '../../theme/cssVars';

interface Props {
    movements: CashMovementRecord[];
}

export default function CashMovementsTable({ movements }: Props) {
    return (
        <div className="table-section">
            <h3>{t('cash_movements')}</h3>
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
                        {movements.map((movement) => (
                            <tr key={movement.id}>
                                <td>{movement.date}</td>
                                <td className="merchant-cell">
                                    <div className="logo-container">
                                        <div
                                            className="logo-fallback"
                                            style={{ backgroundColor: movement.color }}
                                        >
                                            {movement.label.charAt(0).toUpperCase()}
                                        </div>
                                    </div>
                                    <span>{movement.label}</span>
                                </td>
                                <td>
                                    <span
                                        className="category-badge"
                                        style={{
                                            backgroundColor: withAlphaSuffix(movement.color),
                                            color: movement.color,
                                        }}
                                    >
                                        {movement.category}
                                    </span>
                                </td>
                                <td className={movement.amount >= 0 ? 'amount-cell positive' : 'amount-cell negative'}>
                                    {movement.amount >= 0 ? '+' : '-'}
                                    {formatEuro(Math.abs(movement.amount))}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
