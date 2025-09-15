const { run } = require("hardhat");

async function main() {
  console.log("Verifying contracts on Etherscan...");

  const contractAddresses = {
    P256Verifier: "0x04Dd2E76B1962FE4Daa6D074AE900F4269fB8548",
    WebAuthnExample: "0xACd007dE6b8310284Ce352227507334024f77a51",
    TestP256Contract: "0x5E963a1243c840E428525Ef6ee30462848C63ce2"
  };

  try {
    // Verify P256Verifier
    console.log("Verifying P256Verifier...");
    await run("verify:verify", {
      address: contractAddresses.P256Verifier,
      constructorArguments: [],
    });
    console.log("P256Verifier verified successfully");

    // Verify WebAuthnExample
    console.log("Verifying WebAuthnExample...");
    await run("verify:verify", {
      address: contractAddresses.WebAuthnExample,
      constructorArguments: [contractAddresses.P256Verifier],
    });
    console.log("WebAuthnExample verified successfully");

    // Verify TestP256Contract
    console.log("Verifying TestP256Contract...");
    await run("verify:verify", {
      address: contractAddresses.TestP256Contract,
      constructorArguments: [contractAddresses.P256Verifier],
    });
    console.log("TestP256Contract verified successfully");

    console.log("\nAll contracts verified successfully on Etherscan!");
    console.log("\nContract links:");
    console.log(`P256Verifier: https://sepolia.etherscan.io/address/${contractAddresses.P256Verifier}`);
    console.log(`WebAuthnExample: https://sepolia.etherscan.io/address/${contractAddresses.WebAuthnExample}`);
    console.log(`TestP256Contract: https://sepolia.etherscan.io/address/${contractAddresses.TestP256Contract}`);

  } catch (error) {
    console.error("Verification failed:", error.message);
    
    // If verification fails, provide manual verification instructions
    console.log("\nManual verification instructions:");
    console.log("1. Go to https://sepolia.etherscan.io/verifyContract");
    console.log("2. Enter contract address and select 'Solidity (Single file)'");
    console.log("3. Copy the contract source code and paste it");
    console.log("4. Set compiler version to 0.8.19 and optimization enabled (200 runs)");
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
