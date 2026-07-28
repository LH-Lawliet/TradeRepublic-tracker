import type { YearlyRoiData } from '../../logic/types';
import { formatPercent, signedClass } from '../../logic/format';
import { t } from '../../i18n/config';

interface Props {
    yearlyRois: YearlyRoiData[];
    isChartLoading: boolean;
}

export default function YearlyRoiSection({ yearlyRois, isChartLoading }: Props) {
    return (
        <div className="yearly-roi-section">
            <header className="chart-header">
                <h3>{t('annual_roi_title')}</h3>
            </header>
            <p className="roi-note">{t('annual_roi_note')}</p>
            <table>
                <thead>
                    <tr>
                        <th>{t('year')}</th>
                        <th>{t('portfolio_roi')}</th>
                    </tr>
                </thead>
                <tbody>
                    {yearlyRois.map(yr => (
                        <tr key={yr.year}>
                            <td>{yr.year}</td>
                            <td className={signedClass(yr.portfolioRoi)}>
                                {formatPercent(yr.portfolioRoi)}
                            </td>
                        </tr>
                    ))}
                    {yearlyRois.length === 0 && (
                        <tr>
                            <td colSpan={2}>
                                {isChartLoading ? t('loading_chart') : t('no_chart_data')}
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}
