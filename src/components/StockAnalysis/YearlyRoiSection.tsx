import type { YearlyRoiData, RoiMethod } from '../../logic/types';
import { formatPercent, signedClass } from '../../logic/format';
import { t } from '../../i18n/config';

interface Props {
    yearlyRois: YearlyRoiData[];
    isChartLoading: boolean;
    roiMethod: RoiMethod;
    onRoiMethodChange: (value: RoiMethod) => void;
}

const METHOD_HINT: Record<RoiMethod, 'roi_method_intrayear_hint' | 'roi_method_year_start_hint' | 'roi_method_xirr_hint'> = {
    intrayear: 'roi_method_intrayear_hint',
    year_start: 'roi_method_year_start_hint',
    xirr: 'roi_method_xirr_hint',
};

export default function YearlyRoiSection({
    yearlyRois,
    isChartLoading,
    roiMethod,
    onRoiMethodChange,
}: Props) {
    return (
        <div className="yearly-roi-section">
            <header className="chart-header">
                <h3>{t('annual_roi_title')}</h3>
                <label className="roi-method-control" title={t(METHOD_HINT[roiMethod])}>
                    <span>{t('roi_method')}</span>
                    <select
                        value={roiMethod}
                        onChange={(e) => onRoiMethodChange(e.target.value as RoiMethod)}
                    >
                        <option value="intrayear">{t('roi_method_intrayear')}</option>
                        <option value="year_start">{t('roi_method_year_start')}</option>
                        <option value="xirr">{t('roi_method_xirr')}</option>
                    </select>
                </label>
            </header>
            <p className="roi-note">{t(METHOD_HINT[roiMethod])}</p>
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
