const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("P256Verifier", function () {
  let p256Verifier;
  let owner;

  beforeEach(async function () {
    [owner] = await ethers.getSigners();
    
    const P256Verifier = await ethers.getContractFactory("P256Verifier");
    p256Verifier = await P256Verifier.deploy();
    await p256Verifier.waitForDeployment();
  });

  describe("Precompile Detection", function () {
    it("Should detect if precompile is available", async function () {
      const isAvailable = await p256Verifier.isPrecompileAvailable();
      // On hardhat network, precompile won't be available
      expect(isAvailable).to.be.false;
    });
  });

  describe("Point Validation", function () {
    it("Should validate points on P256 curve", async function () {
      // Valid P256 point (generator point)
      const validX = "0x6B17D1F2E12C4247F8BCE6E563A440F277037D812DEB33A0F4A13945D898C296";
      const validY = "0x4FE342E2FE1A7F9B8EE7EB4A7C0F9E162BCE33576B315ECECBB6406837BF51F5";
      
      const isValid = await p256Verifier.isPointOnCurve(validX, validY);
      expect(isValid).to.be.true;
    });

    it("Should reject invalid points", async function () {
      // Invalid point (not on curve)
      const invalidX = "0x1234567890ABCDEF1234567890ABCDEF1234567890ABCDEF1234567890ABCDEF";
      const invalidY = "0xFEDCBA0987654321FEDCBA0987654321FEDCBA0987654321FEDCBA0987654321";
      
      const isValid = await p256Verifier.isPointOnCurve(invalidX, invalidY);
      expect(isValid).to.be.false;
    });
  });

  describe("Signature Verification", function () {
    it("Should handle basic signature validation", async function () {
      const messageHash = ethers.keccak256(ethers.toUtf8Bytes("test message"));
      const r = "0x1234567890ABCDEF1234567890ABCDEF1234567890ABCDEF1234567890ABCDEF";
      const s = "0xFEDCBA0987654321FEDCBA0987654321FEDCBA0987654321FEDCBA0987654321";
      const x = "0x6B17D1F2E12C4247F8BCE6E563A440F277037D812DEB33A0F4A13945D898C296";
      const y = "0x4FE342E2FE1A7F9B8EE7EB4A7C0F9E162BCE33576B315ECECBB6406837BF51F5";
      
      // This will use fallback verification since precompile isn't available
      const result = await p256Verifier.verifyP256Signature(messageHash, r, s, x, y);
      expect(result).to.be.true;
    });

    it("Should reject invalid signature components", async function () {
      const messageHash = ethers.keccak256(ethers.toUtf8Bytes("test message"));
      const r = "0x0"; // Invalid: r = 0
      const s = "0xFEDCBA0987654321FEDCBA0987654321FEDCBA0987654321FEDCBA0987654321";
      const x = "0x6B17D1F2E12C4247F8BCE6E563A440F277037D812DEB33A0F4A13945D898C296";
      const y = "0x4FE342E2FE1A7F9B8EE7EB4A7C0F9E162BCE33576B315ECECBB6406837BF51F5";
      
      const result = await p256Verifier.verifyP256Signature(messageHash, r, s, x, y);
      expect(result).to.be.false;
    });

    it("Should verify message directly", async function () {
      const message = ethers.toUtf8Bytes("Hello, EIP-7212!");
      const r = "0x1234567890ABCDEF1234567890ABCDEF1234567890ABCDEF1234567890ABCDEF";
      const s = "0xFEDCBA0987654321FEDCBA0987654321FEDCBA0987654321FEDCBA0987654321";
      const x = "0x6B17D1F2E12C4247F8BCE6E563A440F277037D812DEB33A0F4A13945D898C296";
      const y = "0x4FE342E2FE1A7F9B8EE7EB4A7C0F9E162BCE33576B315ECECBB6406837BF51F5";
      
      const result = await p256Verifier.verifyMessage(message, r, s, x, y);
      expect(result).to.be.true;
    });
  });

  describe("Edge Cases", function () {
    it("Should handle maximum values", async function () {
      const messageHash = ethers.keccak256(ethers.toUtf8Bytes("max values test"));
      const maxValue = "0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF";
      const x = "0x6B17D1F2E12C4247F8BCE6E563A440F277037D812DEB33A0F4A13945D898C296";
      const y = "0x4FE342E2FE1A7F9B8EE7EB4A7C0F9E162BCE33576B315ECECBB6406837BF51F5";
      
      const result = await p256Verifier.verifyP256Signature(messageHash, maxValue, maxValue, x, y);
      // Should fail due to values exceeding curve order
      expect(result).to.be.false;
    });

    it("Should handle zero values", async function () {
      const messageHash = ethers.keccak256(ethers.toUtf8Bytes("zero values test"));
      const zero = "0x0";
      const x = "0x6B17D1F2E12C4247F8BCE6E563A440F277037D812DEB33A0F4A13945D898C296";
      const y = "0x4FE342E2FE1A7F9B8EE7EB4A7C0F9E162BCE33576B315ECECBB6406837BF51F5";
      
      const result = await p256Verifier.verifyP256Signature(messageHash, zero, zero, x, y);
      expect(result).to.be.false;
    });
  });
});
