import { formatEuro } from '../../logic/format';
import type { CategoryPieSlice } from '../../logic/cash';
import { tooltipContentStyle } from '../../theme/cssVars';

interface TooltipEntry {
    value?: string | number;
    name?: string | number;
    payload?: CategoryPieSlice;
    color?: string;
}

interface Props {
    active?: boolean;
    payload?: TooltipEntry[];
}

export default function ExpenseCategoryPieTooltip({ active, payload }: Props) {
    if (!active || !payload?.length) return null;

    const entry = payload[0];
    const slice = entry?.payload;
    if (!slice) return null;

    const value = Number(entry.value) || slice.value || 0;
    const grouped = slice.grouped ?? [];

    return (
        <div className="expense-pie-tooltip" style={tooltipContentStyle()}>
            <div className="tooltip-label">{slice.name}</div>
            <div className="tooltip-entry">
                <span className="tooltip-dot" style={{ color: slice.color }}>●</span>
                <span>{formatEuro(value)}</span>
            </div>
            {grouped.length > 0 && (
                <div className="tooltip-grouped">
                    {grouped.map(item => (
                        <div className="tooltip-entry" key={item.name}>
                            <span className="tooltip-dot" style={{ color: item.color }}>●</span>
                            <span>{item.name}: {formatEuro(item.value)}</span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
