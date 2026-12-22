import Header from '@/components/Header';
import { setRequestLocale } from 'next-intl/server';
import { useTranslations, useLocale, useMessages } from 'next-intl';
import type { Metadata } from 'next';
import { SITE } from '@/lib/site';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const baseUrl = SITE.baseUrl;
  const zhUrl = `${baseUrl}/privacy-policy`;
  const enUrl = `${baseUrl}/en/privacy-policy`;
  const selfUrl = locale === 'zh' ? zhUrl : enUrl;

  return {
    title: 'Privacy Policy | Venice Canal Historic District',
    alternates: {
      canonical: selfUrl,
      languages: {
        'zh': zhUrl,
        'en': enUrl,
        'x-default': zhUrl,
      },
    },
  };
}

function PrivacyContent() {
  const t = useTranslations('privacy');
  const ht = useTranslations('header');
  const locale = useLocale();
  const messages = useMessages() as any;
  const homeHref = `/${locale}`;
  const sections = (messages?.privacy?.sections || []) as Array<{ heading: string; content: string }>;

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      <Header solid />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-32 md:pt-24 pb-16">
        <a
          href={homeHref}
          className="inline-flex items-center gap-2 text-sm font-medium mb-10 transition-colors"
          style={{ color: 'var(--accent)' }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          {ht('backToHome')}
        </a>

        <h1 className="font-display text-3xl sm:text-4xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
          {t('title')}
        </h1>
        <p className="text-sm mb-10" style={{ color: 'var(--text-muted)' }}>{t('lastUpdated')}</p>
        <div className="w-12 h-0.5 mb-10" style={{ background: 'var(--accent)' }} />

        <div className="space-y-8">
          {sections.map((section, i) => (
            <div key={i}>
              <h2 className="font-display text-xl font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                {section.heading}
              </h2>
              <p className="leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {section.content}
              </p>
            </div>
          ))}
          <div><h2 className="font-display text-xl font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>{locale === 'zh' ? '联盟链接' : 'Affiliate links'}</h2><p className="leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{locale === 'zh' ? '如果您点击 Viator 链接，Viator 可能使用 Cookie 或类似技术记录推荐并依其隐私政策处理信息。若您预订，我们可能获得佣金。' : 'If you follow a Viator link, Viator may use cookies or similar technology to record the referral and process information under its own privacy policy. We may earn a commission if you book.'}</p></div>
        </div>
      </div>
    </div>
  );
}

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <PrivacyContent />;
}
