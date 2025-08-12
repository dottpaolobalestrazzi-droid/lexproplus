
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/db';
import { cfEmbed } from '@/lib/cfai';

const Body = z.object({
  id: z.string(),
  title: z.string(),
  slug: z.string(),
  content: z.string(), // testo estratto (dal CMS estrai tu o invia URL testo)
  metadata: z.object({
    materia: z.array(z.string()),
    profili: z.array(z.enum(['1','2','3','4'])),
    tipologia: z.string(),
    livello: z.enum(['base','intermedio','avanzato']),
    licenza: z.enum(['privata','pubblica'])
  })
});

function chunkText(t: string, max=800){
  const words = t.split(/\s+/);
  const chunks: string[] = [];
  let cur: string[] = [];
  for (const w of words){
    cur.push(w);
    if (cur.join(' ').length > max){
      chunks.push(cur.join(' '));
      cur = [];
    }
  }
  if (cur.length) chunks.push(cur.join(' '));
  return chunks;
}

export async function POST(req: Request){
  if (process.env.WEBHOOK_TOKEN && req.headers.get('authorization') !== `Bearer ${process.env.WEBHOOK_TOKEN}`){
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const json = await req.json();
  const parse = Body.safeParse(json);
  if (!parse.success) return NextResponse.json({ error: 'Bad payload' }, { status: 400 });

  const { id, title, slug, content, metadata } = parse.data;
  const sb = supabaseAdmin();

  // Upsert document
  const { error: dErr } = await sb.from('documents').upsert({
    id, title, slug, content, metadata, created_at: new Date().toISOString()
  });
  if (dErr) return NextResponse.json({ error: dErr.message }, { status: 500 });

  // Chunk + embed
  const chunks = chunkText(content);
  const embeds = await cfEmbed(chunks);
  const rows = chunks.map((c, i)=> ({
    doc_id: id, idx: i, chunk: c, embedding: embeds[i]
  }));

  // Delete old chunks, insert new
  await sb.from('chunks').delete().eq('doc_id', id);
  const { error: cErr } = await sb.from('chunks').insert(rows);
  if (cErr) return NextResponse.json({ error: cErr.message }, { status: 500 });

  return NextResponse.json({ ok: true, chunks: rows.length });
}
