import type { ExpenseRecord } from '../../logic/cash';
import { t } from '../../i18n/config';
import CategoryTableRow from './CategoryTableRow';

interface Props {
    expenses: ExpenseRecord[];
}

export default function ExpenseHistoryTable({ expenses }: Props) {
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
                            <CategoryTableRow
                                key={exp.id}
                                date={exp.date}
                                label={exp.merchant}
                                category={exp.category}
                                color={exp.color}
                                amount={exp.amount}
                                logoUrl={exp.logoUrl}
                            />
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
