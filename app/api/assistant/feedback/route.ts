
import { NextResponse } from 'next/server';
import { z } from 'zod';

const Body = z.object({
  profile: z.enum(['1','2','3','4']),
  query: z.string(),
  answer: z.string(),
  vote: z.enum(['up','down'])
});

export async function POST(req: Request){
  const body = await req.json();
  const parse = Body.safeParse(body);
  if (!parse.success) return NextResponse.json({ ok:false }, { status: 400 });
  // In produzione: salva su DB (Supabase) per dashboard qualità
  console.log('FEEDBACK', body);
  return NextResponse.json({ ok:true });
}
