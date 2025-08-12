
export function cosine(a: number[], b: number[]){
  let dot=0, na=0, nb=0;
  for (let i=0;i<a.length;i++){ const x=a[i]; const y=b[i]; dot += x*y; na += x*x; nb += y*y; }
  if (na===0 || nb===0) return 0;
  return dot / (Math.sqrt(na)*Math.sqrt(nb));
}
