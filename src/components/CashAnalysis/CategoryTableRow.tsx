import { useState } from 'react';
import { formatEuro, signedClass } from '../../logic/format';
import { withAlphaSuffix } from '../../theme/cssVars';

interface Props {
    date: string;
    label: string;
    category: string;
    color: string;
    amount: number;
    logoUrl?: string;
    /** When true, prefix amount with +/- based on sign. */
    signed?: boolean;
}

export default function CategoryTableRow({
    date,
    label,
    category,
    color,
    amount,
    logoUrl,
    signed = false,
}: Props) {
    const [imageError, setImageError] = useState(false);

    const amountClass = signed
        ? `amount-cell ${signedClass(amount)}`
        : 'amount-cell';
    const amountText = signed
        ? `${amount >= 0 ? '+' : '-'}${formatEuro(Math.abs(amount))}`
        : formatEuro(amount);

    return (
        <tr>
            <td>{date}</td>
            <td className="merchant-cell">
                <div className="logo-container">
                    {!imageError && logoUrl ? (
                        <img
                            src={logoUrl}
                            alt="logo"
                            onError={() => setImageError(true)}
                        />
                    ) : (
                        <div className="logo-fallback" style={{ backgroundColor: color }}>
                            {label.charAt(0).toUpperCase()}
                        </div>
                    )}
                </div>
                <span>{label}</span>
            </td>
            <td>
                <span
                    className="category-badge"
                    style={{
                        backgroundColor: withAlphaSuffix(color),
                        color,
                    }}
                >
                    {category}
                </span>
            </td>
            <td className={amountClass}>{amountText}</td>
        </tr>
    );
}
