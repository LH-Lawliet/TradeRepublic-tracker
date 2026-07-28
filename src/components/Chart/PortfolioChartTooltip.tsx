import { memo } from 'react';
import { t } from '../../i18n/config';
import { formatEuro, formatPercentPoints } from '../../logic/format';

interface TooltipEntry {
    dataKey?: string | number;
    name?: string;
    value?: unknown;
    color?: string;
}

interface Props {
    active?: boolean;
    payload?: TooltipEntry[];
    label?: string;
    isAbsolute: boolean;
    isMerged: boolean;
    hoveredSymbol: string | null;
    symbolNames: Record<string, string>;
}

function PortfolioChartTooltip({
    active,
    payload,
    label,
    isAbsolute,
    isMerged,
    hoveredSymbol,
    symbolNames,
}: Props) {
    if (!active || !payload || !payload.length) return null;

    // If in separated mode and hovering over a specific symbol, filter the tooltip data
    const displayPayload = (!isMerged && hoveredSymbol)
        ? payload.filter((entry) =>
            entry.dataKey === `${hoveredSymbol}_absolute` ||
            entry.dataKey === `${hoveredSymbol}_relative`
        )
        : payload;

    if (displayPayload.length === 0) return null;

    return (
        <div className="custom-tooltip">
            <p className="tooltip-label">{label}</p>
            {displayPayload.map((entry) => {
                const safeName = String(entry.name || entry.dataKey || '');
                const cleanName = safeName.replace('_absolute', '').replace('_relative', '');
                const labelName = (cleanName === 'absoluteValue' || cleanName === 'relativeReturn')
                    ? t('total_portfolio')
                    : (symbolNames[cleanName] || cleanName);

                const val = Number(entry.value) || 0;
                const valueStr = isAbsolute ? formatEuro(val) : formatPercentPoints(val);

                return (
                    <div key={String(entry.dataKey)} className="tooltip-entry">
                        <span className="tooltip-dot" style={{ color: entry.color }}>●</span>
                        {labelName}: {valueStr}
                    </div>
                );
            })}
        </div>
    );
}

export default memo(PortfolioChartTooltip);
