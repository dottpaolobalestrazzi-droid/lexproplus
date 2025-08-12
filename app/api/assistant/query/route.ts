
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/db';
import { cfChat, cfEmbed } from '@/lib/cfai';
import { cosine } from '@/lib/cosine';

const Body = z.object({
  profile: z.enum(['1','2','3','4']),
  query: z.string().min(5)
});

export async function POST(req: Request){
  const body = await req.json();
  const parse = Body.safeParse(body);
  if (!parse.success) return NextResponse.json({ error: 'Bad request' }, { status: 400 });
  const { profile, query } = parse.data;
  const sb = supabaseAdmin();

  // 1) Embed query
  const [qVec] = await cfEmbed([query]);

  // 2) Prefilter candidates by profile + rudimentary full-text match
  const { data: docs } = await sb
    .from('documents')
    .select('id,title,slug,metadata,content')
    .limit(200);
  const candIds = (docs||[])
    .filter(d => (d.metadata?.profili||[]).includes(profile) && (d.title+ ' ' + d.content).toLowerCase().includes(query.toLowerCase().split(' ')[0]))
    .map(d=>d.id);

  const { data: ch } = await sb
    .from('chunks')
    .select('doc_id, idx, chunk, embedding')
    .in('doc_id', candIds.length ? candIds : (docs||[]).map(d=>d.id))
    .limit(1000);

  // 3) Rank by cosine
  const scored = (ch||[]).map(c => ({
    ...c,
    score: cosine(qVec, c.embedding as number[])
  })).sort((a,b)=> b.score - a.score).slice(0, 8);

  // 4) Build context and citations
  const byDoc: Record<string, any[]> = {};
  scored.forEach(s => { byDoc[s.doc_id] = byDoc[s.doc_id] || []; byDoc[s.doc_id].push(s); });
  const citedDocIds = Object.keys(byDoc).slice(0,4);
  const citedDocs = (docs||[]).filter(d=>citedDocIds.includes(d.id));
  const contextBlocks = citedDocs.map(d => {
    const pieces = (byDoc[d.id]||[]).sort((a,b)=>a.idx-b.idx).map(x=>x.chunk).join('\n');
    return `# ${d.title} (/${d.slug})\n${pieces}`;
  }).join('\n\n');

  // 5) System prompt per profilo con regole di stile
  const baseRules = `Parola precisa; verbi attivi; evita passivi/nominalizzazioni; evita avverbi vacui; simmetria formale. Mostra citazioni ai documenti usati (titolo + slug). Concludi con un disclaimer.`;
  const profSpec: Record<string,string> = {
    '1': 'Profilo: Studente universitario — tecnico ma accessibile, schema e definizioni nette, eventuali domande di autovalutazione.',
    '2': 'Profilo: Notaio o praticante — prassi e formalità, non alterare modelli salvo richiesta.',
    '3': 'Profilo: Avvocato o praticante — taglio operativo, formulari e adempimenti.',
    '4': 'Profilo: Candidato alla magistratura — teoria rigorosa, espositiva continua; al termine chiedi se servono sentenze aggiornate.'
  };
  const sys = `${baseRules}\n${profSpec[profile]}\nSe l’utente non seleziona esattamente uno dei profili, rispondi solo: "Per favore, indica esattamente uno dei quattro profili indicati, senza modificarli, per permettermi di rispondere in modo corretto e coerente."`;

  const userMsg = `Richiesta: ${query}\n\nContesto RAG (estratti dalla Library):\n${contextBlocks}`;

  // 6) Call CF chat
  const modelAnswer = await cfChat([
    { role:'system', content: sys },
    { role:'user', content: userMsg }
  ]);

  // 7) Citations + disclaimer
  const citations = citedDocs.map(d => ({ title: d.title, slug: d.slug }));
  const disclaimer = 'Testo generato a fini informativi; verifica sempre norme, prassi e formulari applicabili.';
  const final = `${modelAnswer}\n\nCITAZIONI: ${citations.map(c=>`${c.title} — /library/${c.slug}`).join(' | ')}\n${disclaimer}`;

  return NextResponse.json({ answer: final, citations });
}
