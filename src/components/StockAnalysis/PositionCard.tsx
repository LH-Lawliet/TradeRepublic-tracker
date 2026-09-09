import type { Position, YearlyRoiData } from '../../logic/types';
import { formatEuro, formatPercent, signedClass } from '../../logic/format';
import { t } from '../../i18n/config';

interface Props {
    position: Position;
    yearlyRois: YearlyRoiData[];
    onSelect: (pos: Position) => void;
    sold?: boolean;
}

export default function PositionCard({ position, yearlyRois, onSelect, sold = false }: Props) {
    // Extract up to 5 chronological years for this specific asset
    const assetYearlyRois = yearlyRois
        .filter(yr => yr.assetRois[position.Symbol] !== undefined)
        .map(yr => ({ year: yr.year, roi: yr.assetRois[position.Symbol]! }));

    const avgRoi = assetYearlyRois.length > 0
        ? assetYearlyRois.reduce((acc, curr) => acc + curr.roi, 0) / assetYearlyRois.length
        : null;

    const recentRois = assetYearlyRois.slice(-5);

    return (
        <div
            className={`position-card${sold ? ' sold' : ''}`}
            onClick={() => onSelect(position)}
        >
            <div className="card-top">
                <span className="symbol">{position.Symbol}</span>
                <div className="card-top-right">
                    {sold && <span className="sold-badge">{t('sold_badge')}</span>}
                    <span className="account">{position.Account}</span>
                </div>
            </div>
            <h3 className="name">{position.Name}</h3>
            <div className="card-metrics">
                {sold ? (
                    <>
                        {position.FirstEntryDate && (
                            <span>{t('first_entry')}: {position.FirstEntryDate}</span>
                        )}
                        {position.LastExitDate && (
                            <span>{t('last_exit')}: {position.LastExitDate}</span>
                        )}
                        <span>{t('price')}: {formatEuro(position.Price)}</span>
                    </>
                ) : (
                    <>
                        <span>{t('quantity')}: {position.Quantity}</span>
                        <span>{t('price')}: {formatEuro(position.Price)}</span>
                        <span className="total">{formatEuro(position.TotalValue)}</span>
                    </>
                )}
            </div>

            {assetYearlyRois.length > 0 && (
                <div className="card-yearly-metrics">
                    <div className="avg-roi">
                        {t('average_yearly_roi')}:{' '}
                        <span className={signedClass(avgRoi!)}>
                            {formatPercent(avgRoi!)}
                        </span>
                    </div>
                    <div className="roi-badges">
                        {recentRois.map(yr => (
                            <span key={yr.year} className={`roi-badge ${signedClass(yr.roi)}`}>
                                {yr.year}: {formatPercent(yr.roi, 1)}
                            </span>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
