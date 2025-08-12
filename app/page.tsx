
export default function Page(){
  return (
    <section className="hero">
      <div className="container">
        <h1>LexPro — moderno, intuitivo, top di gamma</h1>
        <p>Assistant con pipeline RAG, Library con citazioni, Percorsi per profili, Toolkit operativo, Aggiornamenti e dashboard qualità. Performance AA/SEO 90+.</p>
        <div style={{display:'flex', gap:8, marginTop:12}}>
          <a className="btn" href="/assistant">Apri Assistant</a>
          <a className="btn ghost" href="/percorsi">Scegli un Percorso</a>
        </div>
      </div>
    </section>
  )
}
