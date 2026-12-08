
const hre = require("hardhat");

async function main() {
    const contractAddress =
        "0x5FbDB2315678afecb367f032d93F642f64180aa3";

    const MaizeTrace = await hre.ethers.getContractAt(
        "MaizeTrace",
        contractAddress
    );

    const history = await MaizeTrace.getBatchHistory(1);

    console.log("MAIZETRACE SUPPLY CHAIN VERIFICATION");
    console.log("-----------------------------------");
    console.log("Batch ID: MZ-001");
    console.log("Total events:", history.length);

    history.forEach((event, index) => {
        console.log("\nEvent:", index + 1);
        console.log("Actor:", event.actor);
        console.log("Action:", event.action);
        console.log("Location:", event.location);
        console.log("Notes:", event.notes);
        console.log(
            "Timestamp:",
            new Date(Number(event.timestamp) * 1000).toLocaleString()
        );
    });
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
