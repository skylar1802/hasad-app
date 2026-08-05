import PageLayout from '../components/Layout/PageLayout';
import { useTranslation } from 'react-i18next';

export default function Home() {
  const { t } = useTranslation();
  return (
    <PageLayout title={t('nav.home')}>
      <p className="text-gray-500 dark:text-gray-400">{t('home.today')}</p>
    </PageLayout>
  );
}
