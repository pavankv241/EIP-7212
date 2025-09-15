// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title P256Library
 * @dev Library providing clean interface for P256 signature verification
 * @notice This library wraps the P256Verifier contract with additional utilities
 */
library P256Library {
    // P256 curve order
    uint256 constant P256_ORDER = 0xFFFFFFFF00000000FFFFFFFFFFFFFFFFBCE6FAADA7179E84F3B9CAC2FC632551;
    
    // Error definitions
    error InvalidSignature();
    error InvalidPublicKey();
    error PrecompileNotAvailable();
    
    /**
     * @dev Verifies a P256 signature using the verifier contract
     * @param verifier The P256Verifier contract address
     * @param messageHash The message hash to verify
     * @param signature The signature data (r, s, x, y)
     * @return success True if signature is valid
     */
    function verifySignature(
        address verifier,
        bytes32 messageHash,
        P256Signature memory signature
    ) internal view returns (bool success) {
        (bool callSuccess, bytes memory returnData) = verifier.staticcall(
            abi.encodeWithSignature(
                "verifyP256Signature(bytes32,uint256,uint256,uint256,uint256)",
                messageHash,
                signature.r,
                signature.s,
                signature.x,
                signature.y
            )
        );
        
        if (!callSuccess || returnData.length == 0) {
            return false;
        }
        
        return abi.decode(returnData, (bool));
    }
    
    /**
     * @dev Verifies a message signature
     * @param verifier The P256Verifier contract address
     * @param message The message to verify
     * @param signature The signature data
     * @return success True if signature is valid
     */
    function verifyMessage(
        address verifier,
        bytes memory message,
        P256Signature memory signature
    ) internal view returns (bool success) {
        bytes32 messageHash = keccak256(message);
        return verifySignature(verifier, messageHash, signature);
    }
    
    /**
     * @dev Verifies a signature with additional validation
     * @param verifier The P256Verifier contract address
     * @param messageHash The message hash to verify
     * @param signature The signature data
     * @return success True if signature is valid
     */
    function verifySignatureWithValidation(
        address verifier,
        bytes32 messageHash,
        P256Signature memory signature
    ) internal view returns (bool success) {
        // Validate signature components
        if (!isValidSignature(signature)) {
            revert InvalidSignature();
        }

        // Check if verifier contract exists
        if (verifier.code.length == 0) {
            revert PrecompileNotAvailable();
        }

        return verifySignature(verifier, messageHash, signature);
    }

    /**
     * @dev Validates signature components
     * @param signature The signature to validate
     * @return valid True if signature components are valid
     */
    function isValidSignature(P256Signature memory signature) internal pure returns (bool valid) {
        return signature.r != 0 && 
               signature.s != 0 && 
               signature.r < P256_ORDER && 
               signature.s < P256_ORDER &&
               signature.x != 0 && 
               signature.y != 0;
    }
    
    /**
     * @dev Creates a P256Signature struct from raw components
     * @param r The r component
     * @param s The s component
     * @param x The x coordinate of public key
     * @param y The y coordinate of public key
     * @return signature The P256Signature struct
     */
    function createSignature(
        uint256 r,
        uint256 s,
        uint256 x,
        uint256 y
    ) internal pure returns (P256Signature memory signature) {
        signature.r = r;
        signature.s = s;
        signature.x = x;
        signature.y = y;
    }
    
    /**
     * @dev Converts signature to bytes for storage or transmission
     * @param signature The signature to convert
     * @return data The signature as bytes
     */
    function signatureToBytes(P256Signature memory signature) internal pure returns (bytes memory data) {
        return abi.encode(signature.r, signature.s, signature.x, signature.y);
    }
    
    /**
     * @dev Converts bytes to P256Signature
     * @param data The signature data as bytes
     * @return signature The P256Signature struct
     */
    function bytesToSignature(bytes memory data) internal pure returns (P256Signature memory signature) {
        require(data.length == 128, "Invalid signature data length");
        
        (signature.r, signature.s, signature.x, signature.y) = abi.decode(data, (uint256, uint256, uint256, uint256));
    }
}

/**
 * @dev P256Signature struct for holding signature data
 */
struct P256Signature {
    uint256 r;
    uint256 s;
    uint256 x;
    uint256 y;
}
