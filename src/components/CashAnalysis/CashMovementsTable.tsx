import type { CashMovementRecord } from '../../logic/cash';
import { t } from '../../i18n/config';
import CategoryTableRow from './CategoryTableRow';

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
                            <CategoryTableRow
                                key={movement.id}
                                date={movement.date}
                                label={movement.label}
                                category={movement.category}
                                color={movement.color}
                                amount={movement.amount}
                                signed
                            />
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
