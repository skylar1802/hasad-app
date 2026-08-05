import PageLayout from '../components/Layout/PageLayout';
import { useTranslation } from 'react-i18next';

export default function Stats() {
  const { t } = useTranslation();
  return (
    <PageLayout title={t('nav.stats')}>
      <p className="text-gray-500 dark:text-gray-400">{t('stats.completionRate')}</p>
    </PageLayout>
  );
}
