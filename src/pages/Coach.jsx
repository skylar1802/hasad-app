import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import PageLayout from '../components/Layout/PageLayout';
import { getApiKey, streamCoachReply, coachErrorKey } from '../ai/coach';

const SUGGESTIONS = ['planToday', 'whyStuck', 'newHabit'];
const HISTORY_KEY = 'hasad.coachHistory';
const MAX_SAVED = 30;

export default function Coach() {
  const { t } = useTranslation();
  const [messages, setMessages] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem(HISTORY_KEY)) || []; } catch { return []; }
  });
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);
  const hasKey = !!getApiKey();

  useEffect(() => {
    sessionStorage.setItem(HISTORY_KEY, JSON.stringify(messages.slice(-MAX_SAVED)));
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async (text) => {
    const content = text.trim();
    if (!content || busy) return;
    setError('');
    setInput('');
    const history = [...messages, { role: 'user', content }];
    setMessages([...history, { role: 'assistant', content: '' }]);
    setBusy(true);
    try {
      await streamCoachReply(history, (partial) => {
        setMessages([...history, { role: 'assistant', content: partial }]);
      });
    } catch (e) {
      setMessages(history.slice(0, -1));
      setInput(content);
      setError(t(coachErrorKey(e)));
    } finally {
      setBusy(false);
    }
  };

  if (!hasKey) {
    return (
      <PageLayout title={t('coach.title')}>
        <div className="text-center py-10 px-2">
          <p className="text-5xl mb-4">🤖</p>
          <p className="text-sm text-gray-700 dark:text-gray-300 mb-2 font-bold">{t('coach.needKey')}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-6 leading-relaxed">{t('coach.needKeyDesc')}</p>
          <Link to="/settings" className="inline-block px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold">
            {t('coach.goSettings')}
          </Link>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout title={t('coach.title')}>
      <div className="flex flex-col gap-3 pb-24">
        {messages.length === 0 && (
          <div className="text-center py-6">
            <p className="text-4xl mb-3">🤖</p>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">{t('coach.intro')}</p>
            <div className="flex flex-col gap-2">
              {SUGGESTIONS.map((s) => (
                <button key={s} onClick={() => send(t(`coach.suggestions.${s}`))}
                  className="p-3 rounded-xl bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 text-xs font-bold text-purple-700 dark:text-purple-300">
                  {t(`coach.suggestions.${s}`)}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
            m.role === 'user'
              ? 'self-start bg-amber-500 text-white'
              : 'self-end bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100'
          }`}>
            {m.content || <span className="animate-pulse">…</span>}
          </div>
        ))}

        {error && (
          <p className="p-2.5 rounded-xl bg-red-50 dark:bg-red-900/20 text-xs text-red-600 dark:text-red-300 text-center">{error}</p>
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={(e) => { e.preventDefault(); send(input); }}
        className="fixed bottom-16 left-0 right-0 p-3 bg-white dark:bg-gray-950 border-t border-gray-200 dark:border-gray-800 flex gap-2 z-40">
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={t('coach.placeholder')}
          className="flex-1 px-3 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-sm text-gray-900 dark:text-gray-100" />
        <button type="submit" disabled={busy || !input.trim()}
          className="px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-sm font-bold disabled:opacity-40">
          {t('coach.send')}
        </button>
      </form>
    </PageLayout>
  );
}
