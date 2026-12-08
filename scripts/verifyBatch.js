
const hre = require("hardhat");

async function main() {
    const contractAddress =
        "0x5FbDB2315678afecb367f032d93F642f64180aa3";

    const MaizeTrace = await hre.ethers.getContractAt(
        "MaizeTrace",
        contractAddress
    );

    const batch = await MaizeTrace.batches(1);

    console.log("BLOCKCHAIN BATCH VERIFICATION");
    console.log("-----------------------------");
    console.log("Batch ID:", batch.id.toString());
    console.log("Farmer address:", batch.farmer);
    console.log("Product:", batch.product);
    console.log("Origin:", batch.origin);
    console.log("Harvest date:", batch.harvestDate);
    console.log("Quantity:", batch.quantityKg.toString(), "kg");
    console.log("Exists:", batch.exists);
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
