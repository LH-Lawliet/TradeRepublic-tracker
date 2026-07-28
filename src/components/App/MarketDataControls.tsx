import { t } from '../../i18n/config';

interface Props {
    enabled: boolean;
    onToggle: (enabled: boolean) => void;
}

export default function MarketDataControls({ enabled, onToggle }: Props) {
    return (
        <div className="market-data-controls">
            <label className="market-data-toggle">
                <input
                    type="checkbox"
                    checked={enabled}
                    onChange={(event) => onToggle(event.target.checked)}
                />
                <span>{t('online_market_data')}</span>
            </label>
            <span className={enabled ? 'mode-online' : 'mode-offline'}>
                {enabled ? t('online_mode') : t('offline_mode')}
            </span>
        </div>
    );
}
