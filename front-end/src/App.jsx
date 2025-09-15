import React, { useMemo, useState } from 'react'
import { ethers } from 'ethers'
import { ADDRESSES, P256VerifierAbi, WebAuthnExampleAbi, RPC_URL } from './config.js'
import { parseCoseP256PublicKey } from './utils/cose.js'
import { parseDerEcdsaSignature } from './utils/der.js'

export default function App() {
  const [provider, setProvider] = useState(() => new ethers.JsonRpcProvider(RPC_URL))
  const [signer, setSigner] = useState(null)
  const [account, setAccount] = useState('')
  const [challenge, setChallenge] = useState('0x')
  const [x, setX] = useState('')
  const [y, setY] = useState('')
  const [r, setR] = useState('')
  const [s, setS] = useState('')
  const [status, setStatus] = useState('')

  const verifierR = useMemo(() => new ethers.Contract(ADDRESSES.P256Verifier, P256VerifierAbi, provider), [provider])
  const webAuthnR = useMemo(() => new ethers.Contract(ADDRESSES.WebAuthnExample, WebAuthnExampleAbi, provider), [provider])

  const verifierW = useMemo(() => signer ? new ethers.Contract(ADDRESSES.P256Verifier, P256VerifierAbi, signer) : null, [signer])
  const webAuthnW = useMemo(() => signer ? new ethers.Contract(ADDRESSES.WebAuthnExample, WebAuthnExampleAbi, signer) : null, [signer])

  async function connect() {
    if (!window.ethereum) { setStatus('No wallet'); return }
    const browserProvider = new ethers.BrowserProvider(window.ethereum)
    await browserProvider.send('eth_requestAccounts', [])
    const s = await browserProvider.getSigner()
    const addr = await s.getAddress()
    setSigner(s)
    setAccount(addr)
    setStatus('Connected')
  }

  async function fetchChallenge() {
    try {
      const code = await provider.getCode(ADDRESSES.WebAuthnExample)
      if (code === '0x') throw new Error('Contract not found at address')
      const c = await webAuthnR.generateChallenge(account || ethers.ZeroAddress)
      setChallenge(c)
      setStatus('Challenge fetched')
    } catch (e) {
      setStatus(e.message || 'Failed to fetch challenge')
    }
  }

  async function checkPoint() {
    try {
      const ok = await verifierR.isPointOnCurve(x, y)
      setStatus(`Point on curve: ${ok}`)
    } catch (e) {
      setStatus(e.message)
    }
  }

  async function registerKey() {
    if (!webAuthnW) { setStatus('Connect wallet'); return }
    const tx = await webAuthnW.registerKey(x, y)
    await tx.wait()
    setStatus('Key registered')
  }

  async function authenticate() {
    if (!webAuthnW) { setStatus('Connect wallet'); return }
    const sig = { r, s, x, y }
    const tx = await webAuthnW.authenticate(challenge, sig, x, y)
    await tx.wait()
    setStatus('Authenticated')
  }

  async function webauthnCreate() {
    if (!challenge || challenge === '0x') { setStatus('Generate challenge first'); return }
    const cred = await navigator.credentials.create({
      publicKey: {
        challenge: ethers.getBytes(challenge),
        rp: { name: 'EIP-7212 Demo' },
        user: { id: crypto.getRandomValues(new Uint8Array(32)), name: account || 'user', displayName: account || 'user' },
        pubKeyCredParams: [{ type: 'public-key', alg: -7 }],
        attestation: 'direct'
      }
    })
    const att = cred.response.attestationObject
    if (cred.response.getPublicKey) {
      const pk = new Uint8Array(cred.response.getPublicKey())
      if (pk.length >= 65 && pk[pk.length - 65] === 0x04) {
        const xBytes = pk.slice(pk.length - 64, pk.length - 32)
        const yBytes = pk.slice(pk.length - 32)
        const xHex = '0x' + Array.from(xBytes).map(b=>b.toString(16).padStart(2,'0')).join('')
        const yHex = '0x' + Array.from(yBytes).map(b=>b.toString(16).padStart(2,'0')).join('')
        setX(xHex)
        setY(yHex)
        setStatus('Public key extracted from SPKI')
        return
      }
    }
    try {
      const { xHex256, yHex256 } = parseCoseP256PublicKey(att)
      setX(xHex256); setY(yHex256)
      setStatus('Public key parsed from COSE')
    } catch (e) {
      setStatus('Failed to parse COSE/SPKI public key: ' + e.message)
    }
  }

  async function webauthnGet() {
    if (!challenge || challenge === '0x') { setStatus('Generate challenge first'); return }
    const assertion = await navigator.credentials.get({ publicKey: { challenge: ethers.getBytes(challenge) } })
    const sigBuf = assertion.response.signature
    try {
      const { rHex256, sHex256 } = parseDerEcdsaSignature(sigBuf)
      setR(rHex256); setS(sHex256)
      setStatus('Signature parsed from DER')
    } catch (e) {
      setStatus('Failed to parse signature: ' + e.message)
    }
  }

  return (
    <div style={{ maxWidth: 800, margin: '40px auto', fontFamily: 'sans-serif' }}>
      <h2>EIP-7212 Demo (WebAuthn P-256)</h2>
      <button onClick={connect}>Connect</button>
      <div>Account: {account}</div>
      <hr />

      <div>
        <button onClick={fetchChallenge}>Generate Challenge</button>
        <div>Challenge: {challenge}</div>
      </div>

      <hr />

      <div>
        <h3>Public Key (x,y)</h3>
        <div style={{ marginBottom: 8 }}>
          <button onClick={webauthnCreate}>Create with WebAuthn (extract x,y)</button>
        </div>
        <input placeholder="x (uint256)" value={x} onChange={e => setX(e.target.value)} style={{ width: '100%' }} />
        <input placeholder="y (uint256)" value={y} onChange={e => setY(e.target.value)} style={{ width: '100%', marginTop: 8 }} />
        <div style={{ marginTop: 8 }}>
          <button onClick={checkPoint}>Check Point</button>
          <button onClick={registerKey} style={{ marginLeft: 8 }}>Register Key</button>
        </div>
      </div>

      <hr />

      <div>
        <h3>Signature (r,s)</h3>
        <div style={{ marginBottom: 8 }}>
          <button onClick={webauthnGet}>Sign Challenge (WebAuthn)</button>
        </div>
        <input placeholder="r (uint256)" value={r} onChange={e => setR(e.target.value)} style={{ width: '100%' }} />
        <input placeholder="s (uint256)" value={s} onChange={e => setS(e.target.value)} style={{ width: '100%', marginTop: 8 }} />
        <div style={{ marginTop: 8 }}>
          <button onClick={authenticate}>Authenticate</button>
        </div>
      </div>

      <hr />
      <div>Status: {status}</div>
    </div>
  )
}
