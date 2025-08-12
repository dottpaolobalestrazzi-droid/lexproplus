
import data from '@/../data/library.seed.json';
import { notFound } from 'next/navigation';

export default function Page({ params }: { params: { slug: string }}){
  const doc = (data as any[]).find(d => d.slug === params.slug);
  if (!doc) return notFound();
  return (
    <section className="section">
      <div className="container">
        <h1>{doc.title}</h1>
        <p className="small">Licenza: {doc.metadata.licenza} • Tipologia: {doc.metadata.tipologia} • Livello: {doc.metadata.livello}</p>
        <p>{doc.content}</p>
      </div>
    </section>
  )
}
