const { ethers } = require("hardhat");

async function main() {
  console.log("Deploying EIP-7212 contracts to Sepolia...");

  // Get the deployer account
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);
  console.log("Account balance:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)), "ETH");

  // Get the contract factories
  const P256Verifier = await ethers.getContractFactory("P256Verifier");
  const WebAuthnExample = await ethers.getContractFactory("WebAuthnExample");
  const TestP256Contract = await ethers.getContractFactory("TestP256Contract");

  // Deploy P256Verifier
  console.log("\nDeploying P256Verifier...");
  const p256Verifier = await P256Verifier.deploy();
  await p256Verifier.waitForDeployment();
  const p256VerifierAddress = await p256Verifier.getAddress();
  console.log("P256Verifier deployed to:", p256VerifierAddress);

  // Deploy WebAuthnExample
  console.log("Deploying WebAuthnExample...");
  const webAuthnExample = await WebAuthnExample.deploy(p256VerifierAddress);
  await webAuthnExample.waitForDeployment();
  const webAuthnExampleAddress = await webAuthnExample.getAddress();
  console.log("WebAuthnExample deployed to:", webAuthnExampleAddress);

  // Deploy TestP256Contract
  console.log("Deploying TestP256Contract...");
  const testP256Contract = await TestP256Contract.deploy(p256VerifierAddress);
  await testP256Contract.waitForDeployment();
  const testP256ContractAddress = await testP256Contract.getAddress();
  console.log("TestP256Contract deployed to:", testP256ContractAddress);

  // Verify contracts
  console.log("\nVerifying contracts...");
  const isPrecompileAvailable = await p256Verifier.isPrecompileAvailable();
  console.log("EIP-7212 precompile available on Sepolia:", isPrecompileAvailable);

  // Test basic functionality
  console.log("\nTesting basic functionality...");
  
  // Test point validation
  const validX = "0x6B17D1F2E12C4247F8BCE6E563A440F277037D812DEB33A0F4A13945D898C296";
  const validY = "0x4FE342E2FE1A7F9B8EE7EB4A7C0F9E162BCE33576B315ECECBB6406837BF51F5";
  const isValidPoint = await p256Verifier.isPointOnCurve(validX, validY);
  console.log("Valid P256 point test:", isValidPoint);

  // Test signature validation
  const testMessage = ethers.toUtf8Bytes("Hello EIP-7212 on Sepolia!");
  const messageHash = ethers.keccak256(testMessage);
  const testR = "0x1234567890ABCDEF1234567890ABCDEF1234567890ABCDEF1234567890ABCDEF";
  const testS = "0xFEDCBA0987654321FEDCBA0987654321FEDCBA0987654321FEDCBA0987654321";
  
  console.log("Testing signature verification...");
  const signatureResult = await p256Verifier.verifyP256Signature(messageHash, testR, testS, validX, validY);
  console.log("Signature verification result:", signatureResult);

  console.log("\nDeployment completed successfully!");
  console.log("\nContract addresses on Sepolia:");
  console.log("P256Verifier:", p256VerifierAddress);
  console.log("WebAuthnExample:", webAuthnExampleAddress);
  console.log("TestP256Contract:", testP256ContractAddress);
  
  console.log("\nNetwork info:");
  const network = await ethers.provider.getNetwork();
  console.log("Network name:", network.name);
  console.log("Chain ID:", network.chainId);
  
  console.log("\nNext steps:");
  console.log("1. Verify contracts on Etherscan");
  console.log("2. Test with real P256 signatures from devices");
  console.log("3. Integrate with WebAuthn applications");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
