import { useTranslations } from 'next-intl';

const forecasts = [
  ['localForecast', 'https://forecast.weather.gov/MapClick.php?lat=33.9907&lon=-118.4599'],
  ['surfForecast', 'https://forecast.weather.gov/product.php?issuedby=LOX&product=SRF&site=LOX'],
  ['marineForecast', 'https://marine.weather.gov/MapClick.php?zoneid=pzz655'],
] as const;

export default function WeatherSection() {
  const t = useTranslations('weather');

  return (
    <section id="weather" className="section-padding" style={{ background: 'var(--bg-primary)' }}>
      <div className="max-w-5xl mx-auto">
        <h2 className="font-display text-3xl sm:text-4xl font-semibold" style={{ color: 'var(--text-primary)' }}>
          {t('title')}
        </h2>
        <p className="text-base leading-relaxed mt-3 max-w-3xl" style={{ color: 'var(--text-secondary)' }}>
          {t('subtitle')}
        </p>
        <div className="w-12 h-0.5 my-6" style={{ background: 'var(--accent)' }} />
        <ul className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          {forecasts.map(([label, href]) => (
            <li key={label}>
              <a
                href={href}
                rel="noreferrer"
                className="flex items-center min-h-12 h-full px-4 py-3 rounded-xl border underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4"
                style={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)', color: 'var(--accent)' }}
              >
                {t(label)}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
