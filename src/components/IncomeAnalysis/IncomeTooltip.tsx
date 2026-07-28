import { formatEuro } from '../../logic/format';
import { t } from '../../i18n/config';
import { chartTheme } from '../../theme/cssVars';

interface TooltipEntry {
    dataKey?: string | number;
    value?: string | number;
    color?: string;
}

interface Props {
    active?: boolean;
    label?: string;
    payload?: TooltipEntry[];
}

export default function IncomeTooltip({ active, label, payload }: Props) {
    if (!active || !payload || payload.length === 0) {
        return null;
    }

    const rows = payload
        .filter(entry => entry.dataKey === 'dividend' || entry.dataKey === 'interest')
        .map(entry => ({
            key: String(entry.dataKey),
            label: entry.dataKey === 'dividend' ? t('dividends') : t('interest'),
            value: Number(entry.value) || 0,
            color: entry.color || chartTheme.tickFill(),
        }));

    if (rows.length === 0) {
        return null;
    }

    const visibleTotal = rows.reduce((sum, row) => sum + row.value, 0);

    return (
        <div className="income-tooltip">
            <div className="tooltip-label">{label}</div>
            {rows.map(row => (
                <div className="tooltip-entry" key={row.key}>
                    <span className="tooltip-dot" style={{ color: row.color }}>●</span>
                    <span>{row.label}: {formatEuro(row.value)}</span>
                </div>
            ))}
            <div className="tooltip-total">{t('visible_total')}: {formatEuro(visibleTotal)}</div>
        </div>
    );
}
