import { ethers } from 'ethers'
import MaizeTrace from './contract/MaizeTrace.json'

const CONTRACT_ADDRESS = '0x5FbDB2315678afecb367f032d93F642f64180aa3'

// Connect to the local Hardhat blockchain
export async function connectBlockchain() {
    const provider = new ethers.JsonRpcProvider('http://127.0.0.1:8545')

    const contract = new ethers.Contract(
        CONTRACT_ADDRESS,
        MaizeTrace.abi,
        provider
    )

    return contract
}


// Connect using the currently selected MetaMask account
export async function connectFarmerWallet() {
    if (!window.ethereum) {
        throw new Error("MetaMask is not installed.");
    }

    const provider = new ethers.BrowserProvider(window.ethereum);

    // Ask MetaMask to connect
    await provider.send("eth_requestAccounts", []);

    // Confirm the local Hardhat network
    const network = await provider.getNetwork();

    if (network.chainId !== 31337n) {
        throw new Error("Please connect MetaMask to Hardhat Localhost (31337).");
    }

    const signer = await provider.getSigner();

    const contract = new ethers.Contract(
        CONTRACT_ADDRESS,
        MaizeTrace.abi,
        signer
    );

    return contract;
}

// Read all registered maize batches from the blockchain
export async function getAllBatches() {
    const contract = await connectBlockchain()

    // Get the next batch ID
    const nextBatchId = await contract.nextBatchId()

    const allBatches = []

    // Read each registered batch
    for (let i = 1; i < Number(nextBatchId); i++) {
        const batch = await contract.batches(i)

        if (batch.exists) {
            allBatches.push({
                id: `MZ-${String(i).padStart(3, '0')}`,
                farmer: batch.farmer,
                product: batch.product,
                origin: batch.origin,
                harvestDate: batch.harvestDate,
                quantity: `${batch.quantityKg.toString()} kg`,
                status: 'Registered',
            })
        }
    }

    return allBatches
}
// Read the supply-chain history of a maize batch
export async function getBatchHistory(batchId) {
    const contract = await connectBlockchain()

    const history = await contract.getBatchHistory(batchId)

    return history.map((event) => ({
        actor: event.actor,
        action: event.action,
        location: event.location,
        notes: event.notes,
        timestamp: new Date(
            Number(event.timestamp) * 1000
        ).toLocaleString(),
    }))
}

// Record a new supply-chain event on the blockchain
export async function recordSupplyChainEvent(
    batchId,
    action,
    location,
    notes
) {
    const contract = await connectFarmerWallet()

    const transaction = await contract.addSupplyChainEvent(
        batchId,
        action,
        location,
        notes
    )

    await transaction.wait()

    return transaction
}

// Connect MaizeTrace to the currently selected MetaMask account
export async function connectMetaMask() {
    if (!window.ethereum) {
        throw new Error("MetaMask is not installed");
    }

    const provider = new ethers.BrowserProvider(window.ethereum);

    // Request permission to access the wallet
    await provider.send("eth_requestAccounts", []);

    const network = await provider.getNetwork();

    if (Number(network.chainId) !== 31337) {
        throw new Error("Please select the Hardhat Localhost network in MetaMask");
    }

    const signer = await provider.getSigner();

    const contract = new ethers.Contract(
        CONTRACT_ADDRESS,
        MaizeTrace.abi,
        signer
    );

    return {
        contract,
        address: await signer.getAddress()
    };
}
