
const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MaizeTrace", function () {

    let maizeTrace;
    let owner;
    let farmer;
    let transporter;
    let stranger;

    beforeEach(async function () {

        [owner, farmer, transporter, stranger] =
            await ethers.getSigners();

        const MaizeTrace =
            await ethers.getContractFactory("MaizeTrace");

        maizeTrace = await MaizeTrace.deploy();

        await maizeTrace.waitForDeployment();

        await maizeTrace.assignRole(farmer.address, 1);
        await maizeTrace.assignRole(transporter.address, 2);
    });

    it("Should allow a farmer to register maize", async function () {

        await maizeTrace.connect(farmer).registerBatch(
            "White Maize",
            "Kitale, Kenya",
            "2026-11-20",
            500
        );

        const batch = await maizeTrace.batches(1);

        expect(batch.product).to.equal("White Maize");
        expect(batch.quantityKg).to.equal(500n);
    });

    it("Should prevent an unauthorized user from registering maize", async function () {

        await expect(
            maizeTrace.connect(stranger).registerBatch(
                "White Maize",
                "Kitale",
                "2026-11-20",
                500
            )
        ).to.be.revertedWith("Unauthorized user role");
    });

    it("Should allow a transporter to record an event", async function () {

        await maizeTrace.connect(farmer).registerBatch(
            "White Maize",
            "Kitale",
            "2026-11-20",
            500
        );

        await maizeTrace.connect(transporter).addSupplyChainEvent(
            1,
            "Collected maize",
            "Kitale",
            "Collected 500kg"
        );

        const history = await maizeTrace.getBatchHistory(1);

        expect(history.length).to.equal(1);
        expect(history[0].action).to.equal("Collected maize");
    });

    it("Should prevent an unassigned user from recording an event", async function () {

        await maizeTrace.connect(farmer).registerBatch(
            "White Maize",
            "Kitale",
            "2026-11-20",
            500
        );

        await expect(
            maizeTrace.connect(stranger).addSupplyChainEvent(
                1,
                "Collected maize",
                "Kitale",
                "Unauthorized attempt"
            )
        ).to.be.revertedWith("Unauthorized participant");
    });

});
