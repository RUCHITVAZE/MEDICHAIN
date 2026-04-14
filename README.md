# ⚕ MediChain — Medicine Authenticity Tracker

> Blockchain-based medicine verification system. Immutable batch records, public verification, role-based access.

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Smart Contract | Solidity ^0.8.0 |
| Blockchain | Ganache (local) |
| Deployment | Truffle |
| Backend | Node.js + Express |
| Frontend | HTML, CSS, JavaScript |
| Web3 | Web3.js |
| Wallet | MetaMask |

---

## 📁 Folder Structure

```
MediChainApp/
├── contracts/
│   ├── Medicine.sol        ← Main smart contract
│   └── Migrations.sol
├── migrations/
│   ├── 1_initial_migration.js
│   └── 2_deploy_contracts.js
├── public/
│   ├── home.html           ← Landing page
│   ├── verify.html         ← Public verification (no MetaMask needed)
│   ├── register.html       ← Manufacturer panel (MetaMask required)
│   └── app-verify.js       ← Verification logic
├── app.js                  ← Express server
├── truffle-config.js
└── package.json
```

---

## 🚀 Setup & Run

### Step 1 — Install Dependencies

```bash
# Install Node dependencies
npm install

# Install Truffle globally (if not already)
npm install -g truffle
```

### Step 2 — Start Ganache

1. Open **Ganache** (desktop app)
2. Click **Quickstart**
3. Make sure it's running on **port 7545**
4. Note down **Account[0]** (Admin) and **Account[1]** (Manufacturer) addresses and private keys

### Step 3 — Deploy Smart Contract

```bash
truffle migrate --reset
```

You should see the `Medicine` contract deployed with an address.

### Step 4 — Start the Server

```bash
node app.js
```

Server starts at `http://localhost:3000`

---

## 🦊 MetaMask Setup

1. Open MetaMask → Add Network:
   - Network Name: `Ganache Local`
   - RPC URL: `http://127.0.0.1:7545`
   - Chain ID: `1337`
   - Currency: `ETH`

2. Import Account[0] (Admin) using private key from Ganache
3. Import Account[1] (Manufacturer) using private key from Ganache

---

## 🎬 Demo Flow

| Step | Who | Action |
|---|---|---|
| 1 | Admin (Account[0]) | Open `register.html` → Add Account[1] as manufacturer |
| 2 | Manufacturer (Account[1]) | Register medicine: Paracetamol, Batch: PCM-001 |
| 3 | Manufacturer | Advance phase → Quality Check → Distributed |
| 4 | Anyone | Open `verify.html` → Type PCM-001 → See ✅ GENUINE |
| 5 | Anyone | Type fake ID XYZ-999 → See ❌ NOT FOUND |
| 6 | Manufacturer | Register another medicine → Mark as ❌ FAILED |
| 7 | Anyone | Verify that batch → See ⚠ FAILED QUALITY CHECK |

---

## 🔑 Passcode

Manufacturer Panel passcode: **`medi2024`**

---

## 📜 Smart Contract — Key Functions

```solidity
addManufacturer(address)          // Admin only
registerMedicine(name, batchId, manufacturer, expiry)  // Manufacturer only
advancePhase(batchId)             // Manufacturer only → Manufactured → QC → Distributed
markFailed(batchId)               // Manufacturer only → marks isAuthentic = false
verifyMedicine(batchId)           // Public, read-only
```

---

## 🌟 Pages

- **`/home.html`** — Landing page with live medicine count from blockchain
- **`/verify.html`** — Public verification (no MetaMask, no login needed)
- **`/register.html`** — Manufacturer panel (passcode + MetaMask required)

---

## 💡 Why This Matters

Counterfeit medicines are a major problem in India and worldwide. MediChain provides:
- **Immutable records** — batch history cannot be altered
- **Public verification** — patients/chemists verify instantly with just a Batch ID
- **Role-based trust** — Admin → Manufacturer → Public, three tiers
- **Zero login** for verification — friction-free for end users

---

*Built with Solidity, Truffle, Web3.js, and Node.js*
