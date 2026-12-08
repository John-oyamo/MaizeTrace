
const hre = require("hardhat");

async function main() {
    const accounts = await hre.ethers.getSigners();

    console.log("MAIZETRACE ACCOUNTS");
    console.log("-------------------");

    for (let i = 0; i < accounts.length; i++) {
        console.log(
            `Account ${i}: ${await accounts[i].getAddress()}`
        );
    }
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
