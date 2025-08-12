
import type { ProfileId } from './const';

export type LibraryDoc = {
  id: string;
  title: string;
  slug: string;
  content: string;
  metadata: {
    materia: string[];
    profili: ProfileId[];
    tipologia: string; // es. 'formulario', 'massima', 'dottrina'
    livello: 'base'|'intermedio'|'avanzato';
    licenza: 'privata'|'pubblica';
  };
};

// --- Placeholder: in produzione usa Supabase pgvector o altro Vector DB ---
export async function hybridSearch(
  query: string,
  profile: ProfileId,
  filters?: Partial<LibraryDoc['metadata']>
): Promise<LibraryDoc[]> {
  // Mock: keyword scoring + simple filter by profile and materia if provided
  const db = await getLocalDB();
  const Q = query.toLowerCase();
  let res = db.filter(d => d.metadata.profili.includes(profile));
  if (filters?.materia?.length) {
    res = res.filter(d => d.metadata.materia.some(m => filters.materia!.includes(m)));
  }
  // naive score
  const scored = res.map(d => ({
    d,
    s: (d.title + " " + d.content).toLowerCase().split(Q).length - 1
  })).sort((a,b)=> b.s - a.s);
  return scored.slice(0,5).map(x=>x.d);
}

async function getLocalDB(): Promise<LibraryDoc[]> {
  // In produzione sostituisci con fetch al tuo DB
  const data = await import('../data/library.seed.json');
  return data.default as LibraryDoc[];
}

export function formatAnswer(
  profile: ProfileId,
  query: string,
  hits: LibraryDoc[]
){
  const disclaimer = 'Testo generato a fini informativi; verifica sempre norme, prassi e formulari applicabili.';
  const introByProfile: Record<ProfileId,string> = {
    "1": "Imposta lo studio con schema essenziale e definizioni nette.",
    "2": "Applica struttura prassistica conforme a formalità e modelli.",
    "3": "Redigi con taglio operativo e adempimenti puntuali.",
    "4": "Sviluppa esposizione rigorosa e sistematica, continua."
  };
  let body = introByProfile[profile] + "\n\n";
  body += `Richiesta: ${query}\n\n`;
  if (!hits.length){
    body += "Nessun riferimento diretto in Library; fornisco struttura generale e metodo.";
  } else {
    body += "Fonti pertinenti in Library:\n";
    hits.forEach((h,i)=>{
      body += `${i+1}. ${h.title} — /library/${h.slug}\n`;
    });
  }
  if (profile==="4"){
    body += "\nVuoi che ti fornisca anche alcune sentenze rilevanti e aggiornate su questo argomento?";
  }
  body += `\n\n${disclaimer}`;
  return body;
}
