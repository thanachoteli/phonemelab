const API_URL =
  import.meta.env.VITE_API_URL ??
  (import.meta.env.DEV ? 'http://localhost:8000' : 'https://phonemelab.onrender.com')

export async function convertG2P(text: string): Promise<string> {
  const res = await fetch(`${API_URL}/api/convert`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  })
  if (!res.ok) throw new Error('Conversion failed')
  const data = await res.json()
  return data.phonemes
}