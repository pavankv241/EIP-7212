# EIP-7212 Integration

This project implements EIP-7212 precompiled contract for secp256r1 (P256) signature verification, enabling native device authentication methods like Apple's Secure Enclave, Android Keychain, and WebAuthn.

## Overview

EIP-7212 introduces a precompiled contract at address `0x100` that provides efficient P256 signature verification. This implementation includes:

- **P256Verifier**: Core contract for P256 signature verification with fallback support
- **P256Library**: Clean interface library for signature operations
- **WebAuthnExample**: Example contract demonstrating WebAuthn integration
- **Comprehensive Tests**: Test vectors and edge cases

## Features

- EIP-7212 precompile detection and usage
- Fallback implementation for networks without precompile support
- P256 curve validation and signature verification
- WebAuthn integration example
- Comprehensive test coverage
- Gas-efficient implementation

## Installation

```bash
npm install
```

## Compilation

```bash
npx hardhat compile
```

## Testing

```bash
npx hardhat test
```

## Deployment

```bash
npx hardhat run scripts/deploy.js
```

## Usage

### Basic Signature Verification

```solidity
import "./P256Verifier.sol";

contract MyContract {
    P256Verifier public p256Verifier;
    
    constructor(address _p256Verifier) {
        p256Verifier = P256Verifier(_p256Verifier);
    }
    
    function verifySignature(
        bytes32 messageHash,
        uint256 r,
        uint256 s,
        uint256 x,
        uint256 y
    ) external view returns (bool) {
        return p256Verifier.verifyP256Signature(messageHash, r, s, x, y);
    }
}
```

### Using the Library

```solidity
import "./P256Library.sol";

contract MyContract {
    using P256Library for P256Signature;
    
    function verifyWithLibrary(
        bytes32 messageHash,
        P256Signature memory signature
    ) external view returns (bool) {
        return P256Library.verifySignature(
            address(p256Verifier),
            messageHash,
            signature
        );
    }
}
```

## Network Support

EIP-7212 is supported on:
- Polygon
- Arbitrum
- zkSync
- Optimism
- Kakarot

For networks without native support, the fallback implementation will be used.

## Security Considerations

- Always validate public key points are on the P256 curve
- Use nonces to prevent replay attacks
- Implement proper challenge-response mechanisms
- Test thoroughly with real device signatures

## Test Vectors

The project includes comprehensive test vectors for:
- Valid P256 signatures
- Invalid signature components
- Edge cases and boundary conditions
- WebAuthn-specific scenarios

## Contributing

1. Fork the repository
2. Create a feature branch
3. Add tests for new functionality
4. Submit a pull request

## License

MIT License - see LICENSE file for details
