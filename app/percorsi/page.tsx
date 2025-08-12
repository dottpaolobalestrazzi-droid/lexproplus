
import { PROFILES } from '@/lib/const';

export default function Page(){
  return (
    <section className="section">
      <div className="container">
        <h2>Percorsi per profilo</h2>
        <div className="cards" role="list">
          {PROFILES.map(p=>(
            <div className="card" role="listitem" key={p.id}>
              <h3>{p.label}</h3>
              <p>Piano di studio, mappa concettuale e casi-tipo calibrati sul profilo.</p>
              <a className="btn" href={`/assistant?profile=${p.id}`} aria-label={`Apri Assistant per ${p.label}`}>Apri Assistant</a>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
