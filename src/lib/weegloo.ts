import { GuideBook } from '../data/guidebooksData';
import { QuizQuestion, QuizSubject, GradeBand } from '../data/elementaryQuizData';

export const WEEGLOO_CONFIG = {
  spaceId: 'ASdiVi2Y',
  defaultLocale: 'en-US',
  cdaBase: 'https://cda.weegloo.com',
  acmaBase: 'https://acma.weegloo.com',
  acdaBase: 'https://acda.weegloo.com',
  authBase: 'https://auth.weegloo.com',
  deliveryToken:
    (import.meta as any).env?.VITE_WEEGLOO_DELIVERY_TOKEN ||
    'DVRATLdeptK1gQomTDIyvAvV0vqOzzIaidUlYpmjR57oiP4ObAEscHMZmP7rkBw2CbAVbWbZGLrnVXEIKipJKZk2UH5SUzSdxoz3DaszAmnp5GuZ7UYWbKLSBj6kWoZJH8rjHk9PvTkfOPFikRJKQSiUnm0WlT3z8bPKtzw02Uju7JZlk',
  contentTypes: {
    guidebook: '3trmXRM902iOBr3tIKBM96ZXEFhE48',
    quizQuestion: '3trmXRM902iOBr3tIKBM96ZhJlTpKP',
    userNote: '3trmXRM902iOBr3tIKBM96ZqPM5RP6',
    userSavedItem: '3trmXRM902iOBr3tIKBM96a0XUj9YI',
  },
};

const SERVICE_TOKEN_STORAGE = 'alldesk_weegloo_service_token';

export function getServiceUserToken(): string | null {
  try {
    return localStorage.getItem(SERVICE_TOKEN_STORAGE);
  } catch {
    return null;
  }
}

export function setServiceUserToken(token: string | null) {
  try {
    if (token) localStorage.setItem(SERVICE_TOKEN_STORAGE, token);
    else localStorage.removeItem(SERVICE_TOKEN_STORAGE);
  } catch {}
}

// Helper to safely read flattened (CDA/ACDA) or bucketed (CMA/ACMA) fields
function readField<T = any>(fields: Record<string, any>, key: string, fallback?: T): T {
  const val = fields?.[key];
  if (val === undefined || val === null) return fallback as T;
  if (typeof val === 'object' && !Array.isArray(val) && WEEGLOO_CONFIG.defaultLocale in val) {
    return val[WEEGLOO_CONFIG.defaultLocale] as T;
  }
  return val as T;
}

export async function fetchWeeglooGuidebooks(): Promise<GuideBook[]> {
  const url = `${WEEGLOO_CONFIG.cdaBase}/v1/spaces/${WEEGLOO_CONFIG.spaceId}/content-types/${WEEGLOO_CONFIG.contentTypes.guidebook}/contents?limit=50`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${WEEGLOO_CONFIG.deliveryToken}`,
    },
  });
  if (!res.ok) throw new Error(`Weegloo CDA ${res.status}`);
  const data = await res.json();
  const items = Array.isArray(data?.items) ? data.items : [];

  return items
    .map((item: any) => {
      const f = item.fields || {};
      const chapters = readField<any[]>(f, 'chaptersJson', []);
      return {
        id: readField<string>(f, 'bookId', item.sys?.id),
        category: (readField<string>(f, 'category', 'tips') as GuideBook['category']) || 'tips',
        icon: readField<string>(f, 'icon', '📘'),
        badgeKo: readField<string>(f, 'badgeKo', '가이드'),
        badgeEn: readField<string>(f, 'badgeEn', 'GUIDE'),
        titleKo: readField<string>(f, 'titleKo', '가이드북'),
        titleEn: readField<string>(f, 'titleEn', 'Guidebook'),
        subtitleKo: readField<string>(f, 'subtitleKo', ''),
        subtitleEn: readField<string>(f, 'subtitleEn', ''),
        coverGradient: readField<string>(f, 'coverGradient', 'from-blue-600 via-indigo-600 to-slate-900'),
        spineColor: readField<string>(f, 'spineColor', 'bg-slate-950'),
        accentText: readField<string>(f, 'accentText', 'text-blue-100'),
        chapters: Array.isArray(chapters) ? chapters : [],
        _order: Number(readField<number>(f, 'order', 99)),
      };
    })
    .sort((a: any, b: any) => a._order - b._order)
    .map(({ _order, ...book }: any) => book as GuideBook);
}

export async function fetchWeeglooQuizQuestions(): Promise<Omit<QuizQuestion, 'id'>[]> {
  const url = `${WEEGLOO_CONFIG.cdaBase}/v1/spaces/${WEEGLOO_CONFIG.spaceId}/content-types/${WEEGLOO_CONFIG.contentTypes.quizQuestion}/contents?limit=100`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${WEEGLOO_CONFIG.deliveryToken}`,
    },
  });
  if (!res.ok) throw new Error(`Weegloo CDA ${res.status}`);
  const data = await res.json();
  const items = Array.isArray(data?.items) ? data.items : [];

  return items.map((item: any) => {
    const f = item.fields || {};
    const choices = readField<string[]>(f, 'choicesJson', []);
    return {
      subject: readField<QuizSubject>(f, 'subject', 'korean'),
      grade: readField<GradeBand>(f, 'grade', '1-2'),
      question: readField<string>(f, 'question', ''),
      choices: Array.isArray(choices) ? choices : [],
      answer: readField<string>(f, 'answer', ''),
      explanation: readField<string>(f, 'explanation', ''),
    };
  });
}

// ── ServiceUser (ACMA / ACDA) Helpers ───────────────────────────────────────
export async function fetchCurrentServiceUser(token: string) {
  const res = await fetch(`${WEEGLOO_CONFIG.acmaBase}/v1/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`ACMA /v1/me ${res.status}`);
  return res.json();
}

export async function fetchUserNotesFromAcda(token: string) {
  const url = `${WEEGLOO_CONFIG.acdaBase}/v1/spaces/${WEEGLOO_CONFIG.spaceId}/content-types/${WEEGLOO_CONFIG.contentTypes.userNote}/contents?limit=100`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`ACDA notes ${res.status}`);
  const data = await res.json();
  return Array.isArray(data?.items) ? data.items : [];
}

export async function createUserNoteInAcma(
  token: string,
  payload: { noteType: 'note' | 'todo'; title?: string; content?: string; done?: boolean }
) {
  const loc = WEEGLOO_CONFIG.defaultLocale;
  const url = `${WEEGLOO_CONFIG.acmaBase}/v1/spaces/${WEEGLOO_CONFIG.spaceId}/content-types/${WEEGLOO_CONFIG.contentTypes.userNote}/contents`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      fields: {
        noteType: { [loc]: payload.noteType },
        title: { [loc]: payload.title ?? '' },
        content: { [loc]: payload.content ?? '' },
        done: { [loc]: Boolean(payload.done) },
      },
    }),
  });
  if (!res.ok) throw new Error(`ACMA create note ${res.status}`);
  return res.json();
}

export async function deleteUserNoteInAcma(token: string, contentId: string) {
  const url = `${WEEGLOO_CONFIG.acmaBase}/v1/spaces/${WEEGLOO_CONFIG.spaceId}/content-types/${WEEGLOO_CONFIG.contentTypes.userNote}/contents/${contentId}`;
  const res = await fetch(url, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`ACMA delete note ${res.status}`);
}
