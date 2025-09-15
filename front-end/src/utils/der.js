// Parses a DER-encoded ECDSA signature (ASN.1 SEQUENCE of two INTEGERs)
// Returns { rHex256, sHex256 } as 0x-prefixed 32-byte hex strings
export function parseDerEcdsaSignature(derArrayBuffer) {
  const bytes = new Uint8Array(derArrayBuffer)
  let offset = 0

  function expectByte(expected) {
    const b = bytes[offset++]
    if (b !== expected) throw new Error(`DER parse error, expected 0x${expected.toString(16)}, got 0x${b.toString(16)}`)
  }

  function readLength() {
    let len = bytes[offset++]
    if (len < 0x80) return len
    const numBytes = len & 0x7f
    if (numBytes === 1) return bytes[offset++]
    if (numBytes === 2) return (bytes[offset++] << 8) | bytes[offset++]
    throw new Error('Unsupported DER length')
  }

  function readInteger() {
    expectByte(0x02) // INTEGER
    const len = readLength()
    let intBytes = bytes.slice(offset, offset + len)
    offset += len
    // Remove leading 0x00 if present (to force unsigned)
    if (intBytes.length > 0 && intBytes[0] === 0x00) {
      intBytes = intBytes.slice(1)
    }
    // Left-pad to 32 bytes
    const out = new Uint8Array(32)
    const start = 32 - intBytes.length
    if (start < 0) throw new Error('Integer too large for 32 bytes')
    out.set(intBytes, start)
    return '0x' + Array.from(out).map(b => b.toString(16).padStart(2, '0')).join('')
  }

  expectByte(0x30) // SEQUENCE
  readLength()
  const rHex256 = readInteger()
  const sHex256 = readInteger()
  return { rHex256, sHex256 }
}
