// Parse a COSE_Key (CBOR) for ECDSA P-256 public key and return x,y as 0x-prefixed 32-byte hex
// This relies on Web APIs: structured CBOR decode isn't native, so we implement minimal decoder for byte strings map.

function toHex32(u8) {
  if (u8.length !== 32) throw new Error('Expected 32-byte coordinate')
  return '0x' + Array.from(u8).map(b => b.toString(16).padStart(2, '0')).join('')
}

// Minimal CBOR decode for the specific COSE_Key shape we expect.
// For production, use a CBOR lib like cbor-x. Here we support:
// - Major type 5: map
// - Major type 2: byte string
// - Small negative ints for keys
export function parseCoseP256PublicKey(cborBuffer) {
  const bytes = new Uint8Array(cborBuffer)
  let off = 0

  function read() { return bytes[off++] }
  function peek() { return bytes[off] }

  function readUint(n) {
    let v = 0
    for (let i = 0; i < n; i++) v = (v << 8) | read()
    return v >>> 0
  }

  function readLength(ai) {
    if (ai < 24) return ai
    if (ai === 24) return read()
    if (ai === 25) return readUint(2)
    if (ai === 26) return readUint(4)
    throw new Error('Unsupported length')
  }

  function readByteString(ai) {
    const len = readLength(ai)
    const out = bytes.slice(off, off + len)
    off += len
    return out
  }

  function readItem() {
    const ib = read()
    const mt = ib >> 5
    const ai = ib & 31
    if (mt === 2) { // byte string
      return readByteString(ai)
    }
    if (mt === 0) { // unsigned int
      return readLength(ai)
    }
    if (mt === 1) { // negative int (store as negative number)
      const n = readLength(ai)
      return -1 - n
    }
    if (mt === 5) { // map
      const len = readLength(ai)
      const m = new Map()
      for (let i = 0; i < len; i++) {
        const k = readItem()
        const v = readItem()
        m.set(k, v)
      }
      return m
    }
    throw new Error('Unsupported CBOR type')
  }

  const obj = readItem()
  if (!(obj instanceof Map)) throw new Error('Expected COSE_Key map')

  // COSE key parameters for EC2:
  // -1: crv (1 = P-256), -2: x, -3: y
  const crv = obj.get(-1)
  const x = obj.get(-2)
  const y = obj.get(-3)
  if (crv !== 1) throw new Error('Unsupported curve (expect P-256)')
  if (!(x instanceof Uint8Array) || !(y instanceof Uint8Array)) throw new Error('Invalid x/y')

  return { xHex256: toHex32(x), yHex256: toHex32(y) }
}
