import PageLayout from '../components/Layout/PageLayout';
import { useTranslation } from 'react-i18next';

export default function Tasks() {
  const { t } = useTranslation();
  return (
    <PageLayout title={t('nav.tasks')}>
      <p className="text-gray-500 dark:text-gray-400">{t('tasks.add')}</p>
    </PageLayout>
  );
}
