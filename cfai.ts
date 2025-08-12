
const CF_ID = process.env.CF_ACCOUNT_ID!;
const CF_TOKEN = process.env.CF_API_TOKEN!;

export async function cfChat(messages: {role:'system'|'user'|'assistant', content:string}[]){
  const url = `https://api.cloudflare.com/client/v4/accounts/${CF_ID}/ai/v1/chat/completions`;
  const payload = {
    model: "@cf/meta/llama-3.1-8b-instruct",
    messages,
    temperature: 0.2,
    max_tokens: 900
  };
  const res = await fetch(url, {
    method:'POST',
    headers:{ 'Authorization':`Bearer ${CF_TOKEN}`, 'Content-Type':'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok){
    const t = await res.text();
    throw new Error(`CF chat error: ${t}`);
  }
  const data = await res.json();
  return data?.result?.response || data?.choices?.[0]?.message?.content || "";
}

export async function cfEmbed(texts: string[]): Promise<number[][]>{
  // BAAI bge-base-en v1.5 (per demo). Per Italiano valuta bge-m3 quando disponibile.
  const url = `https://api.cloudflare.com/client/v4/accounts/${CF_ID}/ai/run/@cf/baai/bge-base-en-v1.5`;
  const res = await fetch(url, {
    method:'POST',
    headers:{ 'Authorization':`Bearer ${CF_TOKEN}`, 'Content-Type':'application/json' },
    body: JSON.stringify({ text: texts })
  });
  if (!res.ok){
    const t = await res.text();
    throw new Error(`CF embed error: ${t}`);
  }
  const data = await res.json();
  // Workers AI run API typically returns { result: { data: [ [..], [..] ] } } per batch; normalize:
  const arr = (data?.result?.data || data?.data || []);
  return arr;
}
