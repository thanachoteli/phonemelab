// import Navbar from '../components/Navbar.tsx'
// export default function Home() {
//     return (
//         <>
//             <Navbar/>
//             <div className="px-10">
//                 <h1 className="text-lime-100">Grrapheme to Phoneme Converter</h1>
//             </div>

//             <div className="flex justify-center items-center text-lime-100 flex-col">
//                 <input className="mb-2" type="text" name="grapheme" id="grapheme" placeholder="Enter your grapheme here" />
//                 <button class="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700">
//                 Convert
//                 </button>
//                 <textarea readonly rows="4" cols="40">
//             </div>
//         </>
//     )
// }

import { useState } from 'react'
import Navbar from '../components/Navbar'

// Replace this with your real g2p logic or API call
async function convertG2P(text: string): Promise<string> {
  return text
}

export default function App() {
  const [grapheme, setGrapheme] = useState('')
  const [phoneme, setPhoneme] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  const handleConvert = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!grapheme.trim()) return
    setLoading(true)
    try {
      setPhoneme(await convertG2P(grapheme))
    } finally {
      setLoading(false)
    }
  }

  async function convertG2P(text: string): Promise<string> {
  const res = await fetch('http://localhost:8000/api/convert', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  })
  if (!res.ok) throw new Error('Conversion failed')
  const data = await res.json()
  return data.phonemes
}

  const handleCopy = async () => {
    if (!phoneme) return
    await navigator.clipboard.writeText(phoneme)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="mx-auto max-w-2xl px-4 py-12">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-100">
            Thai Grapheme to Phoneme Converter
          </h1>
          <p className="mt-2 text-gray-400">
            Type a <span className="underline">word</span> and get its phonetic transcription.
          </p>
          <p className="text-gray-500">
            Please refer to <span className="font-extrabold">about</span> page for more info about the model
          </p>
        </div>

        <form
          onSubmit={handleConvert}
          className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
        >
          {/* Input */}
          <div>
            <label htmlFor="grapheme" className="mb-1 block text-sm font-medium text-gray-700">
              Grapheme
            </label>
            <input
              id="grapheme"
              type="text"
              value={grapheme}
              onChange={(e) => setGrapheme(e.target.value)}
              placeholder="Enter your grapheme here"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </div>

          {/* Convert button */}
          <button
            type="submit"
            disabled={loading || !grapheme.trim()}
            className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? 'Converting...' : 'Convert'}
          </button>

          {/* Output */}
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label htmlFor="phoneme" className="text-sm font-medium text-gray-700">
                Phoneme
              </label>
              <button
                type="button"
                onClick={handleCopy}
                disabled={!phoneme}
                className="rounded-md px-2 py-1 text-sm font-medium text-indigo-600 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:text-gray-400 disabled:hover:bg-transparent"
              >
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
            <textarea
              id="phoneme"
              readOnly
              rows={4}
              value={phoneme}
              placeholder="Phonemes will appear here"
              className="w-full resize-none rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 font-mono text-gray-900 placeholder-gray-400 focus:outline-none"
            />
          </div>
        </form>
      </main>
    </div>
  )
}