// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "./P256Verifier.sol";
import "./P256Library.sol";

/**
 * @title WebAuthnExample
 * @dev Example contract demonstrating EIP-7212 integration for WebAuthn
 * @notice This contract shows how to use P256 signatures for device authentication
 */
contract WebAuthnExample {
    using P256Library for P256Signature;

    // Events
    event UserRegistered(address indexed user, uint256 indexed publicKeyX, uint256 indexed publicKeyY);
    event AuthenticationSuccessful(address indexed user, bytes32 indexed challenge);
    event AuthenticationFailed(address indexed user, bytes32 indexed challenge);

    // State variables
    P256Verifier public immutable p256Verifier;
    mapping(address => mapping(uint256 => mapping(uint256 => bool))) public registeredKeys;
    mapping(bytes32 => bool) public usedChallenges;
    mapping(address => uint256) public nonces;

    // Errors
    error KeyNotRegistered();
    error ChallengeAlreadyUsed();
    error InvalidSignature();
    error InvalidChallenge();

    constructor(address _p256Verifier) {
        p256Verifier = P256Verifier(_p256Verifier);
    }

    /**
     * @dev Registers a new P256 public key for a user
     * @param publicKeyX The x coordinate of the public key
     * @param publicKeyY The y coordinate of the public key
     */
    function registerKey(uint256 publicKeyX, uint256 publicKeyY) external {
        // Validate that the point is on the P256 curve
        require(p256Verifier.isPointOnCurve(publicKeyX, publicKeyY), "Invalid public key");

        registeredKeys[msg.sender][publicKeyX][publicKeyY] = true;

        emit UserRegistered(msg.sender, publicKeyX, publicKeyY);
    }

    /**
     * @dev Authenticates a user using P256 signature
     * @param challenge The challenge to verify
     * @param signature The P256 signature
     * @param publicKeyX The x coordinate of the public key
     * @param publicKeyY The y coordinate of the public key
     */
    function authenticate(
        bytes32 challenge,
        P256Signature memory signature,
        uint256 publicKeyX,
        uint256 publicKeyY
    ) external {
        // Check if challenge has been used
        if (usedChallenges[challenge]) {
            revert ChallengeAlreadyUsed();
        }

        // Check if key is registered
        if (!registeredKeys[msg.sender][publicKeyX][publicKeyY]) {
            revert KeyNotRegistered();
        }

        // Verify signature
        bool isValid = p256Verifier.verifyP256Signature(
            challenge,
            signature.r,
            signature.s,
            publicKeyX,
            publicKeyY
        );

        if (!isValid) {
            emit AuthenticationFailed(msg.sender, challenge);
            revert InvalidSignature();
        }

        // Mark challenge as used
        usedChallenges[challenge] = true;

        // Update nonce for replay protection
        nonces[msg.sender]++;

        emit AuthenticationSuccessful(msg.sender, challenge);
    }

    /**
     * @dev Authenticates with message hash
     * @param messageHash The message hash to verify
     * @param signature The P256 signature
     * @param publicKeyX The x coordinate of the public key
     * @param publicKeyY The y coordinate of the public key
     */
    function authenticateWithHash(
        bytes32 messageHash,
        P256Signature memory signature,
        uint256 publicKeyX,
        uint256 publicKeyY
    ) external {
        // Check if key is registered
        if (!registeredKeys[msg.sender][publicKeyX][publicKeyY]) {
            revert KeyNotRegistered();
        }

        // Verify signature using library
        bool isValid = P256Library.verifySignature(
            address(p256Verifier),
            messageHash,
            signature
        );

        if (!isValid) {
            revert InvalidSignature();
        }

        // Update nonce
        nonces[msg.sender]++;

        emit AuthenticationSuccessful(msg.sender, messageHash);
    }

    /**
     * @dev Generates a challenge for authentication
     * @param user The user address
     * @return challenge The generated challenge
     */
    function generateChallenge(address user) external view returns (bytes32 challenge) {
        return keccak256(abi.encodePacked(
            user,
            nonces[user],
            block.timestamp,
            block.number
        ));
    }

    /**
     * @dev Checks if a public key is registered for a user
     * @param user The user address
     * @param publicKeyX The x coordinate of the public key
     * @param publicKeyY The y coordinate of the public key
     * @return registered True if the key is registered
     */
    function isKeyRegistered(
        address user,
        uint256 publicKeyX,
        uint256 publicKeyY
    ) external view returns (bool registered) {
        return registeredKeys[user][publicKeyX][publicKeyY];
    }

    /**
     * @dev Gets the current nonce for a user
     * @param user The user address
     * @return nonce The current nonce
     */
    function getUserNonce(address user) external view returns (uint256 nonce) {
        return nonces[user];
    }
}
