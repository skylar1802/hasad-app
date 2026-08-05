import PageLayout from '../components/Layout/PageLayout';
import { useTranslation } from 'react-i18next';

export default function City() {
  const { t } = useTranslation();
  return (
    <PageLayout title={t('nav.city')}>
      <p className="text-gray-500 dark:text-gray-400">{t('city.castle')}</p>
    </PageLayout>
  );
}
