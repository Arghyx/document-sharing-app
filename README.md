# 🗂 StellarDocs

A professional, decentralized document-sharing application built on the **Stellar Network** utilizing **Soroban Smart Contracts**. StellarDocs provides a secure, permanent, and user-centric platform to register, version-control, and selectively share document proofs entirely on-chain. The application is paired with a beautiful, modern glassmorphism dark-theme UI.

---

## ✨ Features

- **📤 Upload Documents:** Register any document on-chain with a cryptographic hash, type, and size. Every upload is permanently recorded on the Stellar testnet with built-in ownership.
- **🔗 Granular Sharing:** Grant or revoke read access per-address with a single transaction. Your documents remain private by default, and sharing permissions are enforced cryptographically.
- **🔄 Version Control:** Update document hashes and sizes as your files evolve. The Soroban contract tracks version numbers and timestamps automatically.
- **🔍 On-Chain Browse:** Query any document by its unique ID, list all registered documents globally, or fetch the global document count—all queried directly from the blockchain state.
- **⚡ Freighter Wallet Integration:** Connect your Freighter wallet in a single click. No seed phrase exposure—all transactions are signed securely in your browser extension.
- **🛡 Ownership Proof:** The smart contract heavily enforces owner-only writes. Your address is your identity—no centralized authority can alter or delete your records.
- **🌌 Premium UI/UX:** A robust, responsive, glassmorphism cosmic dark theme ensuring the smoothest Web3 experience possible.

## 🛠 Tech Stack

### Frontend
- **Framework:** React + Vite
- **Styling:** Vanilla CSS (Glassmorphism & Dark Theme)
- **Wallet Integration:** Freighter Browser Extension

### Blockchain
- **Network:** Stellar Testnet
- **Smart Contracts:** Soroban
- **Language:** Rust
- **Current Contract Address:** `GDBJTUXXOP3DFH4RLICTJDTPHFKNKLPNSE2J32PIUI23GXZHPHOQIQR4`

---

## 📜 Smart Contract Overview

The Soroban smart contract found in `contract/contracts/hello-world/src/lib.rs` provides robust data models and strict access controls. 

### Key Functions
- `upload_doc`: Register a new document with title, hash, type, and size. Initializes sharing metadata.
- `update_doc`: Bump the version and update the file hash/size of an existing document. Owner only.
- `share_doc`: Grant explicit access to another Stellar address. Owner only.
- `revoke_access`: Revoke document access from a previously authorized address. Owner only.
- `get_doc`: Fetch a document's details by its ID.
- `list_docs`: Return a vector of all registered document IDs.

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v16 or higher recommended)
- [Rust](https://www.rust-lang.org/) (for compiling Soroban contracts)
- [Stellar CLI](https://developers.stellar.org/docs/build/smart-contracts/getting-started/setup)
- [Freighter Wallet](https://freighter.app/) (Browser Extension configured to Stellar Testnet)

### Installation & Setup

1. **Clone the repository and install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```

3. **Open the App:** Navigate to [http://localhost:5173](http://localhost:5173) in your browser.

### Building Smart Contracts

If you wish to modify or redeploy the Soroban contracts, navigate to the `contract/` directory:

```bash
cd contract
stellar contract build
# Follow Stellar's official documentation to deploy to Testnet
```

---

## 🖼 Demo & Screenshots

Experience a visually stunning and robust decentralised app:

![Demo Image 1](./public/1.png)
![Demo Image 2](./public/2.png)
![Demo Image 3](./public/3.png)

---

## ⚠️ Disclaimer

StellarDocs is actively deployed to the **Stellar Testnet**. Please do not use this application for sensitive or production documents until a Mainnet release is available. Use at your own risk.
