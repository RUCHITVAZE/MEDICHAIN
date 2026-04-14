// MediChain — Public Verification Script (No MetaMask needed)
let web3, contract;

const PHASES = ["Manufactured", "Quality Check", "Distributed", "Failed"];
const PHASE_CLASSES = ["manufactured", "qualitycheck", "distributed", "failed"];
const PHASE_ICONS = ["🏭", "🧪", "🚚", "❌"];

async function initWeb3() {
  try {
    web3 = new Web3("http://localhost:7545");

    const res = await fetch("/contract");
    if (!res.ok) throw new Error("Contract not deployed yet");

    const { abi, address } = await res.json();
    contract = new web3.eth.Contract(abi, address);
    return true;
  } catch (err) {
    showError("Could not connect to blockchain: " + err.message);
    return false;
  }
}

async function verifyMedicine() {
  const batchId = document.getElementById("batchInput").value.trim().toUpperCase();

  if (!batchId) {
    showError("Please enter a Batch ID to verify.");
    return;
  }

  hideError();
  showLoading(true);
  hideResult();

  const btn = document.getElementById("verifyBtn");
  btn.disabled = true;

  try {
    if (!contract) {
      const ok = await initWeb3();
      if (!ok) {
        showLoading(false);
        btn.disabled = false;
        return;
      }
    }

    const result = await contract.methods.verifyMedicine(batchId).call();

    console.log("Raw result:", result); // DEBUG

    showLoading(false);
    displayResult(batchId, result);

  } catch (err) {
    showLoading(false);
    showError("Verification failed: " + err.message);
  }

  btn.disabled = false;
}

function displayResult(inputBatchId, result) {
  // ✅ HANDLE BOTH ARRAY + OBJECT FORMAT
  const exists = result[0] ?? result.exists;
  const name = result[1] ?? result.name;
  const batchId = result[2] ?? result.batchId;
  const manufacturer = result[3] ?? result.manufacturer;
  const expiryRaw = result[4] ?? result.expiryDate;
  const phaseNum = result[5] ?? result.phase;
  const isAuthentic = result[6] ?? result.isAuthentic;
  const blockNumber = result[7] ?? result.blockNumber;

  // ✅ Convert expiry safely
  let expiryDate = "N/A";
  if (expiryRaw) {
    const num = Number(expiryRaw);
    if (!isNaN(num)) {
      expiryDate = new Date(num * 1000).toLocaleDateString();
    } else {
      expiryDate = expiryRaw;
    }
  }

  const card = document.getElementById("resultCard");
  const header = document.getElementById("resultHeader");
  const icon = document.getElementById("resultIcon");
  const verdict = document.getElementById("resultVerdict");
  const sub = document.getElementById("resultSub");
  const grid = document.getElementById("resultGrid");

  // Reset classes
  card.className = "result-card";
  header.className = "result-header";
  icon.className = "result-icon";
  verdict.className = "result-verdict";

  if (!exists) {
    // ❌ NOT FOUND
    card.classList.add("fake");
    header.classList.add("fake");
    icon.classList.add("fake");

    icon.textContent = "❌";
    verdict.classList.add("fake");
    verdict.textContent = "NOT FOUND";

    sub.textContent = `Batch ID "${inputBatchId}" does not exist on the blockchain`;

    grid.innerHTML = `
      <div class="result-field" style="grid-column: 1/-1; text-align:center; padding: 30px;">
        <div style="font-size: 2rem;">🚫</div>
        <div style="color: #e74c3c; font-weight: 600;">
          This batch ID does not exist on the blockchain.
        </div>
      </div>
    `;

  } else if (!isAuthentic || parseInt(phaseNum) === 3) {
    // ⚠️ FAILED
    card.classList.add("failed");
    header.classList.add("failed");
    icon.classList.add("failed");

    icon.textContent = "⚠️";
    verdict.classList.add("failed");
    verdict.textContent = "FAILED QUALITY CHECK";

    sub.textContent = "This batch has been marked as failed — do not use";

    grid.innerHTML = buildFieldsGrid(name, batchId, manufacturer, expiryDate, phaseNum, blockNumber);

  } else {
    // ✅ GENUINE
    card.classList.add("genuine");
    header.classList.add("genuine");
    icon.classList.add("genuine");

    icon.textContent = "✅";
    verdict.classList.add("genuine");
    verdict.textContent = "GENUINE";

    sub.textContent = "This batch is verified authentic on the blockchain";

    grid.innerHTML = buildFieldsGrid(name, batchId, manufacturer, expiryDate, phaseNum, blockNumber);
  }

  card.style.display = "block";
}

function buildFieldsGrid(name, batchId, manufacturer, expiryDate, phaseNum, blockNumber) {
  const phaseIndex = parseInt(phaseNum);
  const phaseClass = PHASE_CLASSES[phaseIndex] || "manufactured";
  const phaseLabel = PHASES[phaseIndex] || "Unknown";
  const phaseIcon = PHASE_ICONS[phaseIndex] || "🏭";

  return `
    <div class="result-field">
      <div class="field-label">Medicine Name</div>
      <div class="field-value">${escapeHtml(name)}</div>
    </div>
    <div class="result-field">
      <div class="field-label">Batch ID</div>
      <div class="field-value">${escapeHtml(batchId)}</div>
    </div>
    <div class="result-field">
      <div class="field-label">Manufacturer</div>
      <div class="field-value">${escapeHtml(manufacturer)}</div>
    </div>
    <div class="result-field">
      <div class="field-label">Expiry Date</div>
      <div class="field-value">${expiryDate}</div>
    </div>
    <div class="result-field">
      <div class="field-label">Current Phase</div>
      <div class="field-value">
        <span class="phase-badge ${phaseClass}">
          ${phaseIcon} ${phaseLabel}
        </span>
      </div>
    </div>
    <div class="result-field">
      <div class="field-label">Block</div>
      <div class="field-value">#${blockNumber}</div>
    </div>
  `;
}

function showLoading(show) {
  document.getElementById("loading").style.display = show ? "block" : "none";
}

function showError(msg) {
  const el = document.getElementById("errorMsg");
  el.textContent = "⚠ " + msg;
  el.style.display = "block";
}

function hideError() {
  document.getElementById("errorMsg").style.display = "none";
}

function hideResult() {
  document.getElementById("resultCard").style.display = "none";
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.appendChild(document.createTextNode(str || ""));
  return div.innerHTML;
}

// Enter key support
document.getElementById("batchInput").addEventListener("keydown", function (e) {
  if (e.key === "Enter") verifyMedicine();
});

// Init
initWeb3();