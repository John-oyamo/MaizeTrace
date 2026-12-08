
const hre = require("hardhat");

async function main() {
    const contractAddress =
        "0x5FbDB2315678afecb367f032d93F642f64180aa3";

    const accounts = await hre.ethers.getSigners();

    const maizeTrace = await hre.ethers.getContractAt(
        "MaizeTrace",
        contractAddress,
        accounts[0]
    );

    const participants = [
        { account: 2, role: 2, name: "Transporter" },
        { account: 3, role: 3, name: "Warehouse" },
        { account: 4, role: 4, name: "Processor" },
        { account: 5, role: 5, name: "Retailer" },
        { account: 6, role: 6, name: "Inspector" }
    ];

    for (const participant of participants) {
        const address = await accounts[participant.account].getAddress();

        const transaction = await maizeTrace.assignRole(
            address,
            participant.role
        );

        await transaction.wait();

        console.log(
            participant.name + " assigned to:",
            address
        );
    }

    console.log("All participant roles assigned successfully!");
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
