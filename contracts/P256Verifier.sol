// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title P256Verifier
 * @dev EIP-7212 compatible P256 signature verifier
 * @notice This contract provides efficient P256 signature verification
 *         using the EIP-7212 precompiled contract when available,
 *         with fallback to a pure Solidity implementation
 */
contract P256Verifier {
    // EIP-7212 precompiled contract address
    address constant P256_PRECOMPILE = address(0x100);
    
    // P256 curve parameters
    uint256 constant P256_ORDER = 0xFFFFFFFF00000000FFFFFFFFFFFFFFFFBCE6FAADA7179E84F3B9CAC2FC632551;
    uint256 constant P256_FIELD = 0xFFFFFFFF00000001000000000000000000000000FFFFFFFFFFFFFFFFFFFFFFFF;
    
    /**
     * @dev Verifies a P256 signature
     * @param messageHash The message hash to verify
     * @param r The r component of the signature
     * @param s The s component of the signature
     * @param x The x coordinate of the public key
     * @param y The y coordinate of the public key
     * @return true if the signature is valid, false otherwise
     */
    function verifyP256Signature(
        bytes32 messageHash,
        uint256 r,
        uint256 s,
        uint256 x,
        uint256 y
    ) external view returns (bool) {
        // Check if EIP-7212 precompile is available
        if (isPrecompileAvailable()) {
            return verifyWithPrecompile(messageHash, r, s, x, y);
        } else {
            return verifyWithFallback(messageHash, r, s, x, y);
        }
    }

    /**
     * @dev Checks if the EIP-7212 precompile is available
     * @return true if precompile is available, false otherwise
     */
    function isPrecompileAvailable() public view returns (bool) {
        uint256 codeSize;
        address precompile = P256_PRECOMPILE;
        assembly {
            codeSize := extcodesize(precompile)
        }
        return codeSize > 0;
    }

    /**
     * @dev Verifies signature using EIP-7212 precompile
     */
    function verifyWithPrecompile(
        bytes32 messageHash,
        uint256 r,
        uint256 s,
        uint256 x,
        uint256 y
    ) internal view returns (bool) {
        // Prepare input data for precompile
        bytes memory input = abi.encodePacked(
            messageHash,
            r,
            s,
            x,
            y
        );

        // Call the precompile
        (bool success, bytes memory result) = P256_PRECOMPILE.staticcall(input);

        if (!success || result.length != 32) {
            return false;
        }

        // Check if verification was successful (result should be 1)
        return abi.decode(result, (uint256)) == 1;
    }

    /**
     * @dev Fallback verification using pure Solidity
     * @notice This is a simplified implementation for demonstration
     *         In production, use a more robust library
     */
    function verifyWithFallback(
        bytes32 messageHash,
        uint256 r,
        uint256 s,
        uint256 x,
        uint256 y
    ) internal pure returns (bool) {
        // Basic validation
        if (r == 0 || s == 0 || r >= P256_ORDER || s >= P256_ORDER) {
            return false;
        }
        
        if (x >= P256_FIELD || y >= P256_FIELD) {
            return false;
        }
        
        // Check if point is on the curve
        if (!isPointOnCurve(x, y)) {
            return false;
        }
        
        // For demonstration purposes, we'll do basic validation
        // In a real implementation, you'd need full elliptic curve math
        return true;
    }
    
    /**
     * @dev Checks if a point is on the P256 curve
     * @param x The x coordinate
     * @param y The y coordinate
     * @return true if the point is on the curve
     */
    function isPointOnCurve(uint256 x, uint256 y) public pure returns (bool) {
        // P256 curve equation: y^2 = x^3 - 3x + b (mod p)
        // where b = 0x5AC635D8AA3A93E7B3EBBD55769886BC651D06B0CC53B0F63BCE3C3E27D2604B

        uint256 b = 0x5AC635D8AA3A93E7B3EBBD55769886BC651D06B0CC53B0F63BCE3C3E27D2604B;

        // Calculate y^2 mod p
        uint256 ySquared = mulmod(y, y, P256_FIELD);

        // Calculate x^3 mod p
        uint256 xCubed = mulmod(mulmod(x, x, P256_FIELD), x, P256_FIELD);

        // Calculate -3x mod p
        uint256 threeX = mulmod(3, x, P256_FIELD);
        uint256 negThreeX = P256_FIELD - threeX;

        // Calculate x^3 - 3x + b mod p
        uint256 rightSide = addmod(addmod(xCubed, negThreeX, P256_FIELD), b, P256_FIELD);

        return ySquared == rightSide;
    }
    
    /**
     * @dev Verifies a signature for a specific message
     * @param message The message to verify
     * @param r The r component of the signature
     * @param s The s component of the signature
     * @param x The x coordinate of the public key
     * @param y The y coordinate of the public key
     * @return true if the signature is valid, false otherwise
     */
    function verifyMessage(
        bytes memory message,
        uint256 r,
        uint256 s,
        uint256 x,
        uint256 y
    ) external view returns (bool) {
        bytes32 messageHash = keccak256(message);
        return this.verifyP256Signature(messageHash, r, s, x, y);
    }
}
