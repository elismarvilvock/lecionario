import { ReadingReference, ReadingWithText, Translation } from './types.js';

const API_URL = 'https://api.scripture.api.bible/v1';

let bibleCache: Record<Translation, string> | null = null;

function headers() {
  const apiKey = process.env.API_BIBLE_KEY;
  if (!apiKey) {
    throw new Error('API_BIBLE_KEY não configurada. Defina no ambiente para consultar textos completos.');
  }
  return {
    'api-key': apiKey
  };
}

async function discoverBibles(): Promise<Record<Translation, string>> {
  if (bibleCache) {
    return bibleCache;
  }

  const response = await fetch(`${API_URL}/bibles`, { headers: headers() });
  if (!response.ok) {
    throw new Error(`Falha ao listar bíblias: ${response.status}`);
  }

  const payload = (await response.json()) as { data: Array<{ id: string; abbreviation: string; language: { id: string } }> };
  const biblesPt = payload.data.filter((b) => b.language.id === 'por');

  const pick = (abbr: Translation): string => {
    const exact = biblesPt.find((b) => b.abbreviation.toUpperCase() === abbr);
    if (exact) return exact.id;
    const partial = biblesPt.find((b) => b.abbreviation.toUpperCase().includes(abbr));
    if (partial) return partial.id;
    throw new Error(`Não foi possível localizar a tradução ${abbr} na API.Bible.`);
  };

  bibleCache = {
    ARA: pick('ARA'),
    NAA: pick('NAA'),
    NTLH: pick('NTLH')
  };

  return bibleCache;
}

async function fetchReferenceText(reference: string, translation: Translation): Promise<string> {
  const bibles = await discoverBibles();
  const bibleId = bibles[translation];

  const response = await fetch(
    `${API_URL}/bibles/${bibleId}/search?query=${encodeURIComponent(reference)}&limit=1&sort=relevance`,
    { headers: headers() }
  );

  if (!response.ok) {
    throw new Error(`Falha em busca bíblica (${translation}): ${response.status}`);
  }

  const payload = (await response.json()) as {
    data?: {
      verses?: Array<{ text: string }>;
      passages?: Array<{ content: string }>;
    };
  };

  const verseText = payload.data?.verses?.map((v) => v.text).join(' ');
  if (verseText && verseText.trim().length > 0) {
    return verseText;
  }

  const passageText = payload.data?.passages?.[0]?.content;
  if (passageText && passageText.trim().length > 0) {
    return passageText;
  }

  return 'Texto não encontrado para a referência informada nessa tradução.';
}

export async function hydrateReadings(
  refs: ReadingReference[],
  translation: Translation
): Promise<ReadingWithText[]> {
  const entries = await Promise.all(
    refs.map(async (ref) => {
      try {
        const text = await fetchReferenceText(ref.reference, translation);
        return { ...ref, text };
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Erro desconhecido';
        return {
          ...ref,
          text: `Não foi possível carregar o texto (${translation}): ${message}`
        };
      }
    })
  );

  return entries;
}
