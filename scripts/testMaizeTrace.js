
const hre = require("hardhat");

async function main() {

    const [owner, farmer, transporter] = await hre.ethers.getSigners();

    const MaizeTrace = await hre.ethers.getContractFactory("MaizeTrace");

    const maizeTrace = await MaizeTrace.deploy();

    await maizeTrace.waitForDeployment();

    console.log("MaizeTrace deployed successfully!");

    // Assign roles
    await (await maizeTrace.assignRole(
        farmer.address,
        1
    )).wait();

    await (await maizeTrace.assignRole(
        transporter.address,
        2
    )).wait();

    console.log("Farmer and transporter roles assigned.");

    // Farmer registers maize
    await (await maizeTrace.connect(farmer).registerBatch(
        "White Maize",
        "Kitale, Kenya",
        "2026-11-20",
        500
    )).wait();

    console.log("Maize batch registered!");

    // Transporter records movement
    await (await maizeTrace.connect(transporter).addSupplyChainEvent(
        1,
        "Collected maize",
        "Kitale, Kenya",
        "Collected 500kg from farmer"
    )).wait();

    console.log("Transportation event recorded!");

    // Read batch details
    const batch = await maizeTrace.batches(1);

    console.log("\nBATCH DETAILS");
    console.log("Batch ID:", batch.id.toString());
    console.log("Product:", batch.product);
    console.log("Origin:", batch.origin);
    console.log("Quantity:", batch.quantityKg.toString(), "kg");

    // Read tracking history
    const history = await maizeTrace.getBatchHistory(1);

    console.log("\nSUPPLY CHAIN HISTORY");

    for (const event of history) {
        console.log("Action:", event.action);
        console.log("Location:", event.location);
        console.log("Actor:", event.actor);
    }
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
