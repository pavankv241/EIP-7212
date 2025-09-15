// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "./P256Verifier.sol";
import "./P256Library.sol";

/**
 * @title TestP256Contract
 * @dev Test contract demonstrating P256Library usage
 */
contract TestP256Contract {
    using P256Library for P256Signature;
    
    P256Verifier public immutable p256Verifier;
    
    // Events
    event SignatureVerified(address indexed verifier, bool success);
    event MessageVerified(bytes32 indexed messageHash, bool success);
    
    constructor(address _p256Verifier) {
        p256Verifier = P256Verifier(_p256Verifier);
    }
    
    /**
     * @dev Test signature verification using library
     * @param messageHash The message hash to verify
     * @param signature The P256 signature
     * @return success True if signature is valid
     */
    function testSignatureVerification(
        bytes32 messageHash,
        P256Signature memory signature
    ) external returns (bool success) {
        success = P256Library.verifySignature(
            address(p256Verifier),
            messageHash,
            signature
        );
        
        emit SignatureVerified(address(p256Verifier), success);
        return success;
    }
    
    /**
     * @dev Test message verification using library
     * @param message The message to verify
     * @param signature The P256 signature
     * @return success True if signature is valid
     */
    function testMessageVerification(
        bytes memory message,
        P256Signature memory signature
    ) external returns (bool success) {
        success = P256Library.verifyMessage(
            address(p256Verifier),
            message,
            signature
        );
        
        bytes32 messageHash = keccak256(message);
        emit MessageVerified(messageHash, success);
        return success;
    }
    
    /**
     * @dev Test signature validation
     * @param signature The signature to validate
     * @return valid True if signature components are valid
     */
    function testSignatureValidation(
        P256Signature memory signature
    ) external pure returns (bool valid) {
        return P256Library.isValidSignature(signature);
    }
    
    /**
     * @dev Test signature creation and conversion
     * @param r The r component
     * @param s The s component
     * @param x The x coordinate
     * @param y The y coordinate
     * @return signature The created signature
     * @return signatureBytes The signature as bytes
     */
    function testSignatureCreation(
        uint256 r,
        uint256 s,
        uint256 x,
        uint256 y
    ) external pure returns (P256Signature memory signature, bytes memory signatureBytes) {
        signature = P256Library.createSignature(r, s, x, y);
        signatureBytes = P256Library.signatureToBytes(signature);
    }
    
    /**
     * @dev Test bytes to signature conversion
     * @param signatureBytes The signature as bytes
     * @return signature The P256Signature struct
     */
    function testBytesToSignature(
        bytes memory signatureBytes
    ) external pure returns (P256Signature memory signature) {
        return P256Library.bytesToSignature(signatureBytes);
    }
}
