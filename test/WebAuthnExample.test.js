const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("WebAuthnExample", function () {
  let webAuthnExample;
  let p256Verifier;
  let owner, user1, user2;

  beforeEach(async function () {
    [owner, user1, user2] = await ethers.getSigners();
    
    // Deploy P256Verifier first
    const P256Verifier = await ethers.getContractFactory("P256Verifier");
    p256Verifier = await P256Verifier.deploy();
    await p256Verifier.waitForDeployment();
    
    // Deploy WebAuthnExample
    const WebAuthnExample = await ethers.getContractFactory("WebAuthnExample");
    webAuthnExample = await WebAuthnExample.deploy(await p256Verifier.getAddress());
    await webAuthnExample.waitForDeployment();
  });

  describe("Key Registration", function () {
    it("Should register a valid P256 public key", async function () {
      const publicKeyX = "0x6B17D1F2E12C4247F8BCE6E563A440F277037D812DEB33A0F4A13945D898C296";
      const publicKeyY = "0x4FE342E2FE1A7F9B8EE7EB4A7C0F9E162BCE33576B315ECECBB6406837BF51F5";
      
      await expect(webAuthnExample.connect(user1).registerKey(publicKeyX, publicKeyY))
        .to.emit(webAuthnExample, "UserRegistered")
        .withArgs(await user1.getAddress(), publicKeyX, publicKeyY);
      
      const isRegistered = await webAuthnExample.isKeyRegistered(
        await user1.getAddress(),
        publicKeyX,
        publicKeyY
      );
      expect(isRegistered).to.be.true;
    });

    it("Should reject invalid public key", async function () {
      const invalidX = "0x1234567890ABCDEF1234567890ABCDEF1234567890ABCDEF1234567890ABCDEF";
      const invalidY = "0xFEDCBA0987654321FEDCBA0987654321FEDCBA0987654321FEDCBA0987654321";
      
      await expect(
        webAuthnExample.connect(user1).registerKey(invalidX, invalidY)
      ).to.be.revertedWith("Invalid public key");
    });
  });

  describe("Authentication", function () {
    let publicKeyX, publicKeyY;
    let signature;

    beforeEach(async function () {
      // Register a valid key
      publicKeyX = "0x6B17D1F2E12C4247F8BCE6E563A440F277037D812DEB33A0F4A13945D898C296";
      publicKeyY = "0x4FE342E2FE1A7F9B8EE7EB4A7C0F9E162BCE33576B315ECECBB6406837BF51F5";
      
      await webAuthnExample.connect(user1).registerKey(publicKeyX, publicKeyY);
      
      // Create a test signature
      signature = {
        r: "0x1234567890ABCDEF1234567890ABCDEF1234567890ABCDEF1234567890ABCDEF",
        s: "0xFEDCBA0987654321FEDCBA0987654321FEDCBA0987654321FEDCBA0987654321",
        x: publicKeyX,
        y: publicKeyY
      };
    });

    it("Should authenticate with valid signature", async function () {
      const challenge = ethers.keccak256(ethers.toUtf8Bytes("test challenge"));
      
      await expect(
        webAuthnExample.connect(user1).authenticate(
          challenge,
          signature,
          publicKeyX,
          publicKeyY
        )
      ).to.emit(webAuthnExample, "AuthenticationSuccessful")
        .withArgs(await user1.getAddress(), challenge);
    });

    it("Should reject authentication with unregistered key", async function () {
      const challenge = ethers.keccak256(ethers.toUtf8Bytes("test challenge"));
      const unregisteredX = "0x1234567890ABCDEF1234567890ABCDEF1234567890ABCDEF1234567890ABCDEF";
      const unregisteredY = "0xFEDCBA0987654321FEDCBA0987654321FEDCBA0987654321FEDCBA0987654321";
      
      await expect(
        webAuthnExample.connect(user1).authenticate(
          challenge,
          signature,
          unregisteredX,
          unregisteredY
        )
      ).to.be.revertedWithCustomError(webAuthnExample, "KeyNotRegistered");
    });

    it("Should reject reused challenge", async function () {
      const challenge = ethers.keccak256(ethers.toUtf8Bytes("test challenge"));
      
      // First authentication should succeed
      await webAuthnExample.connect(user1).authenticate(
        challenge,
        signature,
        publicKeyX,
        publicKeyY
      );
      
      // Second authentication with same challenge should fail
      await expect(
        webAuthnExample.connect(user1).authenticate(
          challenge,
          signature,
          publicKeyX,
          publicKeyY
        )
      ).to.be.revertedWithCustomError(webAuthnExample, "ChallengeAlreadyUsed");
    });

    it("Should authenticate with message hash", async function () {
      const messageHash = ethers.keccak256(ethers.toUtf8Bytes("test message"));
      
      await expect(
        webAuthnExample.connect(user1).authenticateWithHash(
          messageHash,
          signature,
          publicKeyX,
          publicKeyY
        )
      ).to.emit(webAuthnExample, "AuthenticationSuccessful")
        .withArgs(await user1.getAddress(), messageHash);
    });
  });

  describe("Challenge Generation", function () {
    it("Should generate unique challenges", async function () {
      const challenge1 = await webAuthnExample.generateChallenge(await user1.getAddress());
      const challenge2 = await webAuthnExample.generateChallenge(await user1.getAddress());
      
      expect(challenge1).to.not.equal(challenge2);
    });

    it("Should generate different challenges for different users", async function () {
      const challenge1 = await webAuthnExample.generateChallenge(await user1.getAddress());
      const challenge2 = await webAuthnExample.generateChallenge(await user2.getAddress());
      
      expect(challenge1).to.not.equal(challenge2);
    });
  });

  describe("Nonce Management", function () {
    it("Should increment nonce after successful authentication", async function () {
      const initialNonce = await webAuthnExample.getUserNonce(await user1.getAddress());
      
      // Register key and authenticate
      const publicKeyX = "0x6B17D1F2E12C4247F8BCE6E563A440F277037D812DEB33A0F4A13945D898C296";
      const publicKeyY = "0x4FE342E2FE1A7F9B8EE7EB4A7C0F9E162BCE33576B315ECECBB6406837BF51F5";
      
      await webAuthnExample.connect(user1).registerKey(publicKeyX, publicKeyY);
      
      const challenge = ethers.keccak256(ethers.toUtf8Bytes("test challenge"));
      const signature = {
        r: "0x1234567890ABCDEF1234567890ABCDEF1234567890ABCDEF1234567890ABCDEF",
        s: "0xFEDCBA0987654321FEDCBA0987654321FEDCBA0987654321FEDCBA0987654321",
        x: publicKeyX,
        y: publicKeyY
      };
      
      await webAuthnExample.connect(user1).authenticate(
        challenge,
        signature,
        publicKeyX,
        publicKeyY
      );
      
      const finalNonce = await webAuthnExample.getUserNonce(await user1.getAddress());
      expect(finalNonce).to.equal(initialNonce + 1n);
    });
  });
});
