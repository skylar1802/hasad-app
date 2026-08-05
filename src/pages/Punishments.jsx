import PageLayout from '../components/Layout/PageLayout';
import { useTranslation } from 'react-i18next';

export default function Punishments() {
  const { t } = useTranslation();
  return (
    <PageLayout title={t('nav.punishments')}>
      <p className="text-gray-500 dark:text-gray-400">{t('punishments.pending')}</p>
    </PageLayout>
  );
}
