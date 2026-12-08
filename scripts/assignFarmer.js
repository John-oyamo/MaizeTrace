const hre = require("hardhat");

async function main() {
    const accounts = await hre.ethers.getSigners();

    const owner = accounts[0];
    const farmer = accounts[1];

    const contractAddress =
        "0x5FbDB2315678afecb367f032d93F642f64180aa3";

    const MaizeTrace = await hre.ethers.getContractAt(
        "MaizeTrace",
        contractAddress,
        owner
    );

    console.log("Contract owner:", owner.address);
    console.log("Farmer account:", farmer.address);

    const transaction = await MaizeTrace.assignRole(
        farmer.address,
        1
    );

    await transaction.wait();

    console.log("Farmer role assigned successfully!");

    const role = await MaizeTrace.userRoles(farmer.address);
    console.log("Farmer role:", role.toString());
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
