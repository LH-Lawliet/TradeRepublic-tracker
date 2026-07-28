import type { RoiRecord } from '../../logic/types';
import { formatEuro, formatPercent, signedClass } from '../../logic/format';
import { t } from '../../i18n/config';
import { TRANSACTION_TYPE_BUY } from '../../theme/charts';

interface Props {
    roiData: RoiRecord[];
}

export default function RoiHistoryTable({ roiData }: Props) {
    return (
        <div className="roi-section">
            <h3>{t('trade_history')}</h3>
            <table>
                <thead>
                    <tr>
                        <th>{t('date')}</th>
                        <th>{t('type')}</th>
                        <th>{t('amount')}</th>
                        <th>{t('roi_abs')}</th>
                        <th>{t('roi_ann')}</th>
                    </tr>
                </thead>
                <tbody>
                    {roiData.map((r, i) => {
                        const isBuy = r.Type.toUpperCase() === TRANSACTION_TYPE_BUY;
                        return (
                            <tr key={i}>
                                <td>{r.Date}</td>
                                <td>{r.Type}</td>
                                <td>{formatEuro(r.Invested)}</td>

                                {/* Only show ROI calculations for BUY transactions */}
                                <td className={isBuy ? signedClass(r.RoiAbs) : 'neutral'}>
                                    {isBuy ? formatPercent(r.RoiAbs) : '-'}
                                </td>
                                <td className={isBuy ? signedClass(r.RoiAnn) : 'neutral'}>
                                    {isBuy ? formatPercent(r.RoiAnn) : '-'}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}
