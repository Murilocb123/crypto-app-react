import React, { useState } from 'react'
import {
  encryptSymmetric, decryptSymmetric,
  encryptAsymmetric, decryptAsymmetric
} from './crypto.js'

export default function App() {
  const [encMode, setEncMode] = useState('symmetric')
  const [decMode, setDecMode] = useState('symmetric')

  const [plainEnc, setPlainEnc] = useState('Olá, mundo seguro!')
  const [outEnc, setOutEnc] = useState('')
  const [errEnc, setErrEnc] = useState('')

  const [cipherDec, setCipherDec] = useState('')
  const [outDec, setOutDec] = useState('')
  const [errDec, setErrDec] = useState('')

  // Keys
  const [symKeyEnc, setSymKeyEnc] = useState('senha-forte-123')
  const [symKeyDec, setSymKeyDec] = useState('senha-forte-123')

  const [pubKey, setPubKey] = useState('')    // RSA public PEM (for encrypt)
  const [privKey, setPrivKey] = useState('')  // RSA private PEM (for decrypt)

  async function doEncrypt() {
    setErrEnc(''); setOutEnc('')
    try {
      if (encMode === 'symmetric') {
        const token = await encryptSymmetric(plainEnc, symKeyEnc)
        setOutEnc(token)
      } else {
        const token = await encryptAsymmetric(plainEnc, pubKey)
        setOutEnc(token)
      }
    } catch (e) {
      setErrEnc(e.message || String(e))
    }
  }

  async function doDecrypt() {
    setErrDec(''); setOutDec('')
    try {
      if (decMode === 'symmetric') {
        const text = await decryptSymmetric(cipherDec, symKeyDec)
        setOutDec(text)
      } else {
        const text = await decryptAsymmetric(cipherDec, privKey)
        setOutDec(text)
      }
    } catch (e) {
      setErrDec(e.message || String(e))
    }
  }

  const copy = async (v) => { try { await navigator.clipboard.writeText(v) } catch {} }

  return (
    <div className="wrap">
      <header>
        <h1>Criptografia: <span className="pill">Simétrica (AES-GCM)</span> &nbsp; <span className="pill">Assimétrica (RSA-OAEP)</span></h1>
        <p>Informe os textos e chaves. O código usa a <strong>Web Crypto API</strong> do navegador (moderno).</p>
      </header>

      <div className="grid">
        <section className="card">
          <h2>🔒 Cifrar</h2>
          <div className="radio-row">
            <label><input type="radio" checked={encMode==='symmetric'} onChange={()=>setEncMode('symmetric')} /> Simétrica (AES-GCM)</label>
            <label><input type="radio" checked={encMode==='asymmetric'} onChange={()=>setEncMode('asymmetric')} /> Assimétrica (RSA-OAEP)</label>
          </div>

          <label>Texto a cifrar</label>
          <textarea value={plainEnc} onChange={e=>setPlainEnc(e.target.value)} placeholder="Digite o texto puro..." />

          {encMode === 'symmetric' ? (
            <>
              <label>Senha / Chave simétrica</label>
              <input value={symKeyEnc} onChange={e=>setSymKeyEnc(e.target.value)} placeholder="Ex.: minhanova-senha-supersegura" />
              <div className="hint">Usamos PBKDF2 (150k iterações, SHA-256) → AES-GCM-256 com salt e IV aleatórios.</div>
            </>
          ) : (
            <>
              <label>Chave pública (PEM / SPKI)</label>
              <textarea value={pubKey} onChange={e=>setPubKey(e.target.value)} placeholder={"-----BEGIN PUBLIC KEY-----\n...\n-----END PUBLIC KEY-----"} />
              <div className="hint">RSA-OAEP/SHA-256. Use para <em>mensagens curtas</em>. Para dados grandes, use esquema híbrido.</div>
            </>
          )}

          <div className="actions">
            <button onClick={doEncrypt}>Cifrar</button>
            <button className="secondary" onClick={()=>{setOutEnc(''); setErrEnc('')}}>Limpar saída</button>
          </div>

          {errEnc && <div className="error">{errEnc}</div>}
          <label>Saída (token / base64)</label>
          <div className="out">{outEnc || '—'}</div>
          <div className="actions">
            <button className="secondary" onClick={()=>copy(outEnc)}>Copiar</button>
          </div>
        </section>

        <section className="card">
          <h2>🔓 Decifrar</h2>
          <div className="radio-row">
            <label><input type="radio" checked={decMode==='symmetric'} onChange={()=>setDecMode('symmetric')} /> Simétrica (AES-GCM)</label>
            <label><input type="radio" checked={decMode==='asymmetric'} onChange={()=>setDecMode('asymmetric')} /> Assimétrica (RSA-OAEP)</label>
          </div>

          <label>Texto cifrado (token / base64)</label>
          <textarea value={cipherDec} onChange={e=>setCipherDec(e.target.value)} placeholder="Cole aqui o token gerado..." />

          {decMode === 'symmetric' ? (
            <>
              <label>Senha / Chave simétrica</label>
              <input value={symKeyDec} onChange={e=>setSymKeyDec(e.target.value)} placeholder="A mesma senha usada na cifragem" />
              <div className="hint">Formato esperado: <code>salt.iv.cipher</code> (todos em base64).</div>
            </>
          ) : (
            <>
              <label>Chave privada (PEM / PKCS8)</label>
              <textarea value={privKey} onChange={e=>setPrivKey(e.target.value)} placeholder={"-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----"} />
            </>
          )}

          <div className="actions">
            <button onClick={doDecrypt}>Decifrar</button>
            <button className="secondary" onClick={()=>{setOutDec(''); setErrDec('')}}>Limpar saída</button>
          </div>

          {errDec && <div className="error">{errDec}</div>}
          <label>Saída (texto puro)</label>
          <div className="out">{outDec || '—'}</div>
          <div className="actions">
            <button className="secondary" onClick={()=>copy(outDec)}>Copiar</button>
          </div>
        </section>
      </div>
    </div>
  )
}
