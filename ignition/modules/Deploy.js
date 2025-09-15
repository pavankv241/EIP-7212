const { buildModule } = require("@nomicfoundation/hardhat-ignition/modules");

module.exports = buildModule("EIP7212Deployment", (m) => {
  // Deploy P256Verifier contract
  const p256Verifier = m.contract("P256Verifier", []);

  // Deploy WebAuthnExample contract with P256Verifier address
  const webAuthnExample = m.contract("WebAuthnExample", [p256Verifier]);

  // Deploy TestP256Contract for testing
  const testP256Contract = m.contract("TestP256Contract", [p256Verifier]);

  return {
    p256Verifier,
    webAuthnExample,
    testP256Contract,
  };
});
