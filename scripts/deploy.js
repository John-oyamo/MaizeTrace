
const hre = require("hardhat");

async function main() {

    console.log("Deploying MaizeTrace...");

    const MaizeTrace = await hre.ethers.getContractFactory("MaizeTrace");

    const maizeTrace = await MaizeTrace.deploy();

    await maizeTrace.waitForDeployment();

    console.log(
        "MaizeTrace deployed to:",
        await maizeTrace.getAddress()
    );
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
