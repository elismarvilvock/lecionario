import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import { getIelbReadings } from './liturgy.js';
import { hydrateReadings } from './bibleApi.js';
import { ReadingType, Translation } from './types.js';
import { buildLiturgicalPdf } from './pdf.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = Fastify({ logger: true });

app.register(fastifyStatic, {
  root: path.join(__dirname, '..', 'public')
});

app.get('/health', async () => ({ ok: true }));

app.get('/api/reading', async (request, reply) => {
  const query = request.query as {
    date?: string;
    type?: ReadingType;
    translation?: Translation;
  };

  const date = query.date ?? new Date().toISOString().slice(0, 10);
  const type: ReadingType = query.type === 'service' ? 'service' : 'daily';
  const translation: Translation =
    query.translation === 'NAA' || query.translation === 'NTLH' ? query.translation : 'ARA';

  const liturgy = getIelbReadings(date, type);
  const readings = await hydrateReadings(liturgy.references, translation);

  return {
    date,
    type,
    translation,
    season: liturgy.season,
    readings
  };
});

app.post('/api/export/pdf', async (request, reply) => {
  const body = request.body as {
    date: string;
    season: string;
    type: ReadingType;
    translation: Translation;
    readings: Array<{ title: string; reference: string; text: string }>;
  };

  const pdf = await buildLiturgicalPdf({
    date: body.date,
    season: body.season,
    typeLabel: body.type === 'service' ? 'Culto/Festa' : 'Diária',
    translation: body.translation,
    readings: body.readings
  });

  reply
    .header('Content-Type', 'application/pdf')
    .header('Content-Disposition', `attachment; filename="lecionario-${body.date}.pdf"`)
    .send(pdf);
});

const port = Number(process.env.PORT ?? 3000);
app.listen({ port, host: '0.0.0.0' }).catch((err) => {
  app.log.error(err);
  process.exit(1);
});
