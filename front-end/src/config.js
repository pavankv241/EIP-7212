export const NETWORK = {
  chainId: 11155111,
  name: 'sepolia'
}

export const SEPOLIA_CHAIN_HEX = '0xaa36a7'
export const RPC_URL = 'https://eth-sepolia.g.alchemy.com/v2/EH0YqqZKDFerFHCBkSo4a15uusnCGdpx'

export const ADDRESSES = {
  P256Verifier: '0x04Dd2E76B1962FE4Daa6D074AE900F4269fB8548',
  WebAuthnExample: '0xACd007dE6b8310284Ce352227507334024f77a51'
}

export const P256VerifierAbi = [
  {
    "inputs": [
      {"internalType": "bytes32","name": "messageHash","type": "bytes32"},
      {"internalType": "uint256","name": "r","type": "uint256"},
      {"internalType": "uint256","name": "s","type": "uint256"},
      {"internalType": "uint256","name": "x","type": "uint256"},
      {"internalType": "uint256","name": "y","type": "uint256"}
    ],
    "name": "verifyP256Signature",
    "outputs": [{"internalType": "bool","name": "","type": "bool"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "uint256","name": "x","type": "uint256"},
      {"internalType": "uint256","name": "y","type": "uint256"}
    ],
    "name": "isPointOnCurve",
    "outputs": [{"internalType": "bool","name": "","type": "bool"}],
    "stateMutability": "pure",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "isPrecompileAvailable",
    "outputs": [{"internalType": "bool","name": "","type": "bool"}],
    "stateMutability": "view",
    "type": "function"
  }
]

export const WebAuthnExampleAbi = [
  { "inputs": [{"internalType":"address","name":"_p256Verifier","type":"address"}], "stateMutability":"nonpayable", "type":"constructor" },
  { "inputs": [ {"internalType":"uint256","name":"publicKeyX","type":"uint256"},{"internalType":"uint256","name":"publicKeyY","type":"uint256"} ], "name":"registerKey","outputs":[],"stateMutability":"nonpayable","type":"function" },
  { "inputs": [ {"internalType":"address","name":"user","type":"address"} ], "name":"generateChallenge","outputs":[{"internalType":"bytes32","name":"challenge","type":"bytes32"}],"stateMutability":"view","type":"function" },
  { "inputs": [ {"internalType":"address","name":"user","type":"address"},{"internalType":"uint256","name":"publicKeyX","type":"uint256"},{"internalType":"uint256","name":"publicKeyY","type":"uint256"} ], "name":"isKeyRegistered","outputs":[{"internalType":"bool","name":"registered","type":"bool"}],"stateMutability":"view","type":"function" },
  { "inputs": [ {"internalType":"address","name":"user","type":"address"} ], "name":"getUserNonce","outputs":[{"internalType":"uint256","name":"nonce","type":"uint256"}],"stateMutability":"view","type":"function" },
  { "inputs": [ {"internalType":"bytes32","name":"challenge","type":"bytes32"},{"components":[{"internalType":"uint256","name":"r","type":"uint256"},{"internalType":"uint256","name":"s","type":"uint256"},{"internalType":"uint256","name":"x","type":"uint256"},{"internalType":"uint256","name":"y","type":"uint256"}],"internalType":"struct P256Signature","name":"signature","type":"tuple"},{"internalType":"uint256","name":"publicKeyX","type":"uint256"},{"internalType":"uint256","name":"publicKeyY","type":"uint256"} ], "name":"authenticate","outputs":[],"stateMutability":"nonpayable","type":"function" }
]
