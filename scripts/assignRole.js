const hre = require("hardhat");

async function main() {
    const contractAddress =
        "0x5FbDB2315678afecb367f032d93F642f64180aa3";

    // Use the administrator account (Account #0)
    const [owner] = await hre.ethers.getSigners();

    const MaizeTrace = await hre.ethers.getContractAt(
        "MaizeTrace",
        contractAddress,
        owner
    );

    // Participant addresses and their roles
    const participants = [
        {
            address: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
            role: 2,
            name: "Transporter"
        },
        {
            address: "0x90F79bf6EB2c4f870365E785982E1f101E93b906",
            role: 3,
            name: "Warehouse"
        },
        {
            address: "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65",
            role: 4,
            name: "Processor"
        },
        {
            address: "0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc",
            role: 5,
            name: "Retailer"
        }
    ];

    console.log("MAIZETRACE ROLE ASSIGNMENT");
    console.log("Administrator:", owner.address);

    for (const participant of participants) {
        const tx = await MaizeTrace.assignRole(
            participant.address,
            participant.role
        );

        await tx.wait();

        console.log(
            participant.name,
            "assigned to:",
            participant.address
        );
    }

    console.log("All participant roles assigned successfully!");
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
