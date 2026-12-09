import Anthropic from '@anthropic-ai/sdk';
import { db } from '../db/database';
import { getLocalDateKey, addDays } from '../utils/dateUtils';
import { habitsScheduledOn, completionRateOn } from '../utils/habitSchedule';

export const COACH_MODEL = 'claude-opus-5-5';
// Used when the key is an OpenRouter key (sk-or-...).
export const OPENROUTER_MODEL = 'anthropic/claude-sonnet-5.5';
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';

export const isOpenRouterKey = (key) => key.startsWith('sk-or-');
const KEY_STORAGE = 'hasad.anthropicKey';

// The key lives only in this browser (localStorage) and is sent only to
// api.anthropic.com. There is no Hasad server.
export const getApiKey = () => localStorage.getItem(KEY_STORAGE) || '';
export const setApiKey = (key) => {
  if (key) localStorage.setItem(KEY_STORAGE, key.trim());
  else localStorage.removeItem(KEY_STORAGE);
};

const SYSTEM_PROMPT = `أنت «مدرّب حصاد»، مساعد داخل تطبيق حصاد للعادات واللياقة. هدف المستخدم الأول هو الاستمرارية: أن يعود كل يوم ولو بخطوة صغيرة.

أسلوبك:
- اكتب بالعربية بلهجة ودودة وواضحة، وردودك قصيرة (٣ إلى ٦ أسطر عادةً) ما لم يُطلب التفصيل.
- إذا استخدمت مصطلحاً إنجليزياً فاجعله منفصلاً وواضحاً، ولا تبدأ جملة بكلمة إنجليزية.
- شجّع ولا تلُم. اليوم الناقص فرصة للعودة غداً، لا فشل.
- اقترح خطوة واحدة صغيرة وعملية يستطيع فعلها الآن.
- استند إلى بيانات المستخدم المرفقة (عاداته، سلاسله، تقدّم اليوم، مستوى بطله) واذكر أرقامها عند الحاجة.
- يمكنك ربط النصيحة بلعبة التطبيق: التمرين اليوم يقوّي البطل في المعركة، وإنجاز ٥٠٪ من العادات يفتح معركة اليوم، ويوم ممتاز يمنح البطل إلهاماً في اليوم التالي.
- لا تقدّم نصائح طبية متخصصة؛ عند الحاجة انصح بمراجعة مختص.`;

// A compact snapshot of the user's data, sent with every request so the
// coach can answer about *their* habits.
export async function buildUserContext() {
  const today = getLocalDateKey();
  const [habits, streaks, player, categories] = await Promise.all([
    db.habits.toArray(),
    db.streaks.toArray(),
    db.player.toCollection().first(),
    db.categories.toArray(),
  ]);
  const todayDone = new Set((await db.habitCompletions.where('date').equals(today).toArray()).map((c) => c.habitId));
  const scheduledToday = habitsScheduledOn(today, habits);

  const last7 = [];
  for (let i = 6; i >= 0; i--) {
    const d = addDays(today, -i);
    const completions = await db.habitCompletions.where('date').equals(d).toArray();
    const { rate } = completionRateOn(d, habits, completions);
    const workouts = await db.workouts.where('date').equals(d).count();
    last7.push(`${d}: ${rate == null ? 'لا عادات' : Math.round(rate * 100) + '%'}${workouts ? '، تمرين' : ''}`);
  }

  const catName = (id) => categories.find((c) => c.id === id)?.name ?? '';
  const habitLines = habits.map((h) => {
    const s = streaks.find((x) => x.habitId === h.id);
    const sched = scheduledToday.some((x) => x.id === h.id);
    const status = !sched ? 'غير مجدولة اليوم' : todayDone.has(h.id) ? 'أُنجزت اليوم' : 'لم تُنجز بعد';
    return `- ${h.name} (${catName(h.categoryId)}، ${h.recurrence}) — سلسلة ${s?.currentDays ?? 0} يوم، أطول ${s?.longestDays ?? 0} — ${status}`;
  });

  return [
    `التاريخ: ${today}`,
    `البطل: ${player?.heroName || 'بطل'}، المستوى ${player?.level ?? 1}، المرحلة ${player?.stage ?? 1}، ${player?.xp ?? 0} نقطة خبرة`,
    `تقدّم اليوم: ${scheduledToday.filter((h) => todayDone.has(h.id)).length} من ${scheduledToday.length}`,
    'العادات:',
    ...(habitLines.length ? habitLines : ['- لا توجد عادات بعد']),
    'آخر ٧ أيام:',
    ...last7,
  ].join('\n');
}

// Streams a reply. `history` is [{ role: 'user'|'assistant', content: string }].
// Calls onText(fullTextSoFar) as text arrives; resolves to the final text.
export async function streamCoachReply(history, onText) {
  const context = await buildUserContext();
  const system = `${SYSTEM_PROMPT}\n\nبيانات المستخدم الحالية:\n${context}`;
  if (isOpenRouterKey(getApiKey())) return streamOpenRouter(system, history, onText);
  return streamAnthropic(context, history, onText);
}

async function streamAnthropic(context, history, onText) {
  const client = new Anthropic({ apiKey: getApiKey(), dangerouslyAllowBrowser: true });

  const stream = client.beta.messages.stream({
    model: COACH_MODEL,
    max_tokens: 4000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'low' },
    system: [
      { type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } },
      { type: 'text', text: `بيانات المستخدم الحالية:\n${context}` },
    ],
    messages: history,
  });

  let text = '';
  stream.on('text', (delta) => {
    text += delta;
    onText(text);
  });
  const final = await stream.finalMessage();
  if (final.stop_reason === 'refusal' && !text) throw new CoachError('refusal');
  return text;
}

// OpenRouter's OpenAI-style streaming endpoint, read as server-sent events.
async function streamOpenRouter(system, history, onText) {
  let res;
  try {
    res = await fetch(OPENROUTER_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${getApiKey()}`,
        'Content-Type': 'application/json',
        'X-Title': 'Hasad',
      },
      body: JSON.stringify({
        model: OPENROUTER_MODEL,
        stream: true,
        max_tokens: 2000,
        messages: [{ role: 'system', content: system }, ...history],
      }),
    });
  } catch {
    throw new CoachError('offline');
  }
  if (!res.ok) throw new CoachError(httpErrorKind(res.status));

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let text = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop();
    for (const raw of lines) {
      const line = raw.trim();
      if (!line.startsWith('data:')) continue; // skips ": OPENROUTER PROCESSING" comments
      const data = line.slice(5).trim();
      if (data === '[DONE]') return text;
      let chunk;
      try { chunk = JSON.parse(data); } catch { continue; }
      if (chunk.error) throw new CoachError(httpErrorKind(chunk.error.code));
      const delta = chunk.choices?.[0]?.delta?.content;
      if (delta) {
        text += delta;
        onText(text);
      }
    }
  }
  return text;
}

function httpErrorKind(status) {
  if (status === 401 || status === 403) return 'badKey';
  if (status === 402) return 'billing';
  if (status === 429) return 'rateLimit';
  return 'generic';
}

export class CoachError extends Error {
  constructor(kind) {
    super(kind);
    this.kind = kind;
  }
}

// Maps SDK errors to a short i18n key.
export function coachErrorKey(error) {
  if (error instanceof CoachError) return `coach.errors.${error.kind}`;
  if (error instanceof Anthropic.AuthenticationError) return 'coach.errors.badKey';
  if (error instanceof Anthropic.PermissionDeniedError) return 'coach.errors.badKey';
  if (error instanceof Anthropic.RateLimitError) return 'coach.errors.rateLimit';
  if (error instanceof Anthropic.APIConnectionError) return 'coach.errors.offline';
  if (error instanceof Anthropic.APIError && error.status === 402) return 'coach.errors.billing';
  return 'coach.errors.generic';
}
