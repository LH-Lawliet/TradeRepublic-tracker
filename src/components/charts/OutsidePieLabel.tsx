import { PIE_LABEL_MIN_PERCENT } from '../../theme/charts';

const RADIAN = Math.PI / 180;

interface Props {
    cx?: number;
    cy?: number;
    midAngle?: number;
    outerRadius?: number;
    percent?: number;
    name?: string | number;
    fill?: string;
    payload?: { color?: string };
    minPercent?: number;
}

/** Outside label + connector; returns null for tiny slices to avoid overlap. */
export default function OutsidePieLabel({
    cx = 0,
    cy = 0,
    midAngle = 0,
    outerRadius = 0,
    percent = 0,
    name = '',
    fill,
    payload,
    minPercent = PIE_LABEL_MIN_PERCENT,
}: Props) {
    if (percent < minPercent) return null;

    const stroke = fill || payload?.color || 'currentColor';
    const sin = Math.sin(-RADIAN * midAngle);
    const cos = Math.cos(-RADIAN * midAngle);
    const sx = cx + outerRadius * cos;
    const sy = cy + outerRadius * sin;
    const mx = cx + (outerRadius + 10) * cos;
    const my = cy + (outerRadius + 10) * sin;
    const ex = mx + (cos >= 0 ? 1 : -1) * 12;
    const ey = my;
    const textAnchor = cos >= 0 ? 'start' : 'end';

    return (
        <g className="pie-slice-label">
            <path
                d={`M${sx},${sy}L${mx},${my}L${ex},${ey}`}
                stroke={stroke}
                fill="none"
                strokeWidth={1}
            />
            <text
                x={ex + (cos >= 0 ? 1 : -1) * 4}
                y={ey}
                dy="0.35em"
                textAnchor={textAnchor}
                className="pie-slice-label-text"
            >
                {`${name} ${(percent * 100).toFixed(0)}%`}
            </text>
        </g>
    );
}
