
'use client';
import { useEffect, useMemo, useState } from 'react';
import { PROFILES, type ProfileId, STYLE_RULES } from '@/lib/const';
import { track } from '@/lib/analytics';

export default function Page(){
  const [profile, setProfile] = useState<ProfileId | ''>('');
  const [q, setQ] = useState('');
  const [answer, setAnswer] = useState('');
  const [hits, setHits] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const urlParams = useMemo(()=> new URLSearchParams(typeof window!='undefined' ? location.search : ''), []);

  useEffect(()=>{
    const p = urlParams.get('profile') as ProfileId | null;
    if (p && ['1','2','3','4'].includes(p)) setProfile(p);
  }, [urlParams]);

  async function ask(){
    if (!profile){
      setAnswer('Per favore, indica esattamente uno dei quattro profili indicati, senza modificarli, per permettermi di rispondere in modo corretto e coerente.');
      return;
    }
    if (!q.trim()) return;
    setLoading(true); setAnswer('Elaboro…'); setHits([]);
    const res = await fetch('/api/assistant/query', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ profile, query: q })
    });
    const data = await res.json();
    setAnswer(data.answer || '');
    setHits(data.citations || []);
    setLoading(false);
    track('assistant_query', { profile, qlen: q.length });
  }

  async function feedback(v: 'up'|'down'){
    await fetch('/api/assistant/feedback', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ profile, query:q, answer, vote: v })});
    track('assistant_feedback', { v });
  }

  return (
    <section className="section">
      <div className="container">
        <h2>Assistant</h2>
        <p className="small">Regole: {STYLE_RULES}</p>
        <label>Profilo</label>
        <select value={profile} onChange={e=>setProfile(e.target.value as any)} aria-label="Seleziona profilo">
          <option value="">— seleziona —</option>
          {PROFILES.map(p=>(<option key={p.id} value={p.id}>{p.id} {p.label}</option>))}
        </select>

        <label>Domanda / traccia</label>
        <textarea value={q} onChange={e=>setQ(e.target.value)} rows={6} placeholder="Inserisci qui la richiesta."></textarea>
        <button className="btn" onClick={ask} disabled={loading}>Chiedi</button>

        <label>Risposta</label>
        <textarea className="output" readOnly value={answer} />

        {hits.length>0 && (
          <div>
            <strong>Citazioni</strong>
            <div className="chips">
              {hits.map((h:any)=>(<a key={h.slug} className="chip" href={`/library/${h.slug}`}>{h.title}</a>))}
            </div>
          </div>
        )}

        <div style={{marginTop:8}}>
          <button className="btn ghost" onClick={()=>feedback('up')} aria-label="Feedback positivo">👍</button>
          <button className="btn ghost" onClick={()=>feedback('down')} aria-label="Feedback negativo" style={{marginLeft:8}}>👎</button>
        </div>
      </div>
    </section>
  )
}
