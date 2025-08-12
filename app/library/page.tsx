
import data from '@/../data/library.seed.json';

export default function Page({ searchParams }: { searchParams: { q?: string }}){
  const q = (searchParams?.q||'').toLowerCase();
  const items = (data as any[]).filter(d => !q || (d.title.toLowerCase().includes(q) || d.content.toLowerCase().includes(q)));
  return (
    <section className="section">
      <div className="container">
        <h2>Library</h2>
        <label>Cerca<input name="q" defaultValue={q} onChange={(e)=>{ location.href = `/library?q=${encodeURIComponent(e.target.value)}`; }} /></label>
        <div className="grid" style={{marginTop:16}}>
          {items.map(it => (
            <a key={it.id} className="card" href={`/library/${it.slug}`}>
              <strong>{it.title}</strong>
              <div className="chips">
                <span className="chip">{it.metadata.tipologia}</span>
                <span className="chip">{it.metadata.livello}</span>
                {it.metadata.materia.map((m:string)=>(<span className="chip" key={m}>{m}</span>))}
              </div>
            </a>
          ))}
          {!items.length && <p>Nessun risultato.</p>}
        </div>
      </div>
    </section>
  )
}
