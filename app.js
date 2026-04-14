const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = 3000;

app.use(express.static(path.join(__dirname, "public")));

app.get("/contract", (req, res) => {
  try {
    const buildPath = path.join(__dirname, "build", "contracts", "Medicine.json");
    if (!fs.existsSync(buildPath)) {
      return res.status(404).json({ error: "Contract not deployed yet. Run: truffle migrate --reset" });
    }
    const contractJSON = JSON.parse(fs.readFileSync(buildPath, "utf8"));
    const abi = contractJSON.abi;
    const networkIds = Object.keys(contractJSON.networks);
    const latestNetwork = networkIds[networkIds.length - 1];
    const address = contractJSON.networks[latestNetwork].address;
    res.json({ abi, address });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`MediChain running at http://localhost:${PORT}`);
  console.log(`Home:    http://localhost:${PORT}/home.html`);
  console.log(`Verify:  http://localhost:${PORT}/verify.html`);
  console.log(`Panel:   http://localhost:${PORT}/register.html`);
});