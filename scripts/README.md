# 🌽 MaizeTrace
### Blockchain-Based Food Supply Chain Transparency System

**Developer:** John Oyamo Otieno  
**Institution:** KCA University  
**Project Area:** Information Technology / Blockchain Technology  
**SDG Alignment:** Sustainable Development Goal 2 – Zero Hunger

---

## 1. Project Overview

MaizeTrace is a blockchain-based food supply chain tracking system designed to improve transparency, traceability and accountability in the maize supply chain in Kenya.

The system records important information about maize batches, including their origin, harvest date, quantity and movement through different supply chain participants.

By using blockchain technology, MaizeTrace provides a tamper-resistant record of supply chain activities, helping stakeholders trace maize from the farmer towards the consumer.

## 2. Problem Statement

Traditional agricultural supply chains may rely on manual record keeping, making it difficult to verify product movement, maintain accurate records and trace the origin of agricultural products.

MaizeTrace addresses these challenges by providing a digital platform where supply chain activities can be recorded and traced using blockchain technology.

## 3. Project Objectives

- Improve transparency in the maize supply chain.
- Enable tracking of maize batches from their origin.
- Maintain tamper-resistant supply chain records.
- Support accountability among supply chain participants.
- Demonstrate the application of blockchain technology in agriculture.

## 4. Key Features

- **Dashboard:** Displays total batches, total maize quantity, goods in transit and registered batch information.
- **Blockchain Connection:** Tests connectivity to the local blockchain network.
- **MetaMask Integration:** Connects participant wallets and authorizes blockchain transactions.
- **Batch Registration:** Allows authorized farmers to register maize batches.
- **Supply Chain Management:** Records activities performed by supply chain participants.
- **Batch Records:** Displays registered maize batch information.
- **Traceability:** Allows users to search for a batch and view its recorded history.
- **Role Management:** Supports Farmer, Transporter, Warehouse, Processor, Retailer and Inspector roles.

## 5. Technologies Used

| Technology | Purpose |
|---|---|
| React | Frontend user interface |
| Vite | Frontend development and build tool |
| Solidity | Smart contract development |
| Hardhat | Smart contract development and testing |
| Ethereum | Blockchain environment |
| Ethers.js | Blockchain interaction |
| MetaMask | Wallet connection and transaction approval |
| JavaScript | Application functionality |
| CSS | User interface styling |

## 6. System Workflow

1. A farmer connects their MetaMask wallet.
2. The farmer registers a maize batch.
3. The smart contract records the batch on the blockchain.
4. Authorized supply chain participants record activities as the maize moves through the supply chain.
5. Users search for a batch using its batch ID.
6. The system displays the available batch information and recorded history.

## 7. Installation and Setup

### Prerequisites

- Node.js and npm
- Git
- MetaMask browser extension
- A modern web browser

### Clone the repository

```bash
git clone https://github.com/John-oyamo/MaizeTrace.git
cd MaizeTrace
```

### Install project dependencies

```bash
npm install
```

### Start the local blockchain

```bash
npx hardhat node
```

Keep this terminal running.

### Deploy the smart contract

Open another terminal in the project root:

```bash
npx hardhat run scripts/deploy.js --network localhost
```

Use the deployed contract address in the frontend blockchain configuration.

### Install frontend dependencies

```bash
cd frontend
npm install
```

### Start the frontend

```bash
npm run dev
```

Open the local URL displayed in the terminal.

**Note:** The application is configured for a local Hardhat blockchain. Users must deploy the contract, configure the frontend contract address and connect MetaMask to the Hardhat Localhost network before using blockchain features.

## 8. Testing

The project includes automated smart contract tests covering:

- Successful batch registration by a farmer.
- Prevention of unauthorized batch registration.
- Recording of supply chain events by an authorized transporter.
- Prevention of event recording by an unassigned participant.

Run the tests from the project root:

```bash
npx hardhat test
```

The four implemented test cases passed during development.

## 9. Limitations

- The current implementation uses a local Hardhat blockchain.
- A public blockchain deployment is not yet included.
- Blockchain records cannot independently guarantee that information initially entered by a participant is truthful.
- Additional access-control rules and production security measures would be needed before real-world deployment.

## 10. Future Improvements

- Deploy the smart contract to a public blockchain test network.
- Integrate QR codes for easier batch identification.
- Introduce more advanced reporting and analytics.
- Improve participant verification and access control.
- Develop a production-ready deployment for agricultural stakeholders.

## 11. Project Status

**Development prototype – functional demonstration.**

The project demonstrates batch registration, participant roles, supply chain event recording and blockchain-based traceability using a local development environment.

## 12. Author

**John Oyamo Otieno**  
IT Degree Student  
KCA University

---

*MaizeTrace – Improving transparency and traceability in agricultural supply chains through blockchain technology.*
