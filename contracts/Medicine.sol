// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract Medicine {
    address public admin;

    enum Phase { Manufactured, QualityCheck, Distributed, Failed }

    struct MedicineRecord {
        uint id;
        string name;
        string batchId;
        string manufacturer;
        string expiryDate;
        Phase currentPhase;
        bool isAuthentic;
        address registeredBy;
        uint blockNumber;
        bool exists;
    }

    mapping(string => MedicineRecord) private medicines;
    mapping(address => bool) public authorizedManufacturers;
    uint public medicineCount;

    event ManufacturerAdded(address manufacturer);
    event MedicineRegistered(string batchId, string name, address registeredBy);
    event PhaseAdvanced(string batchId, Phase newPhase);
    event MedicineFailed(string batchId);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin");
        _;
    }

    modifier onlyManufacturer() {
        require(authorizedManufacturers[msg.sender], "Only manufacturer");
        _;
    }

    constructor() {
        admin = msg.sender;
    }

    function addManufacturer(address _manufacturer) public onlyAdmin {
        authorizedManufacturers[_manufacturer] = true;
        emit ManufacturerAdded(_manufacturer);
    }

    function registerMedicine(
        string memory _name,
        string memory _batchId,
        string memory _manufacturer,
        string memory _expiryDate
    ) public onlyManufacturer {
        require(!medicines[_batchId].exists, "Batch ID already registered");
        require(bytes(_batchId).length > 0, "Batch ID empty");
        require(bytes(_name).length > 0, "Name empty");

        medicineCount++;
        medicines[_batchId] = MedicineRecord({
            id: medicineCount,
            name: _name,
            batchId: _batchId,
            manufacturer: _manufacturer,
            expiryDate: _expiryDate,
            currentPhase: Phase.Manufactured,
            isAuthentic: true,
            registeredBy: msg.sender,
            blockNumber: block.number,
            exists: true
        });

        emit MedicineRegistered(_batchId, _name, msg.sender);
    }

    function advancePhase(string memory _batchId) public onlyManufacturer {
        require(medicines[_batchId].exists, "Medicine not found");
        require(medicines[_batchId].isAuthentic, "Medicine failed");
        require(medicines[_batchId].currentPhase != Phase.Distributed, "Already distributed");

        if (medicines[_batchId].currentPhase == Phase.Manufactured) {
            medicines[_batchId].currentPhase = Phase.QualityCheck;
        } else if (medicines[_batchId].currentPhase == Phase.QualityCheck) {
            medicines[_batchId].currentPhase = Phase.Distributed;
        }

        emit PhaseAdvanced(_batchId, medicines[_batchId].currentPhase);
    }

    function markFailed(string memory _batchId) public onlyManufacturer {
        require(medicines[_batchId].exists, "Medicine not found");
        medicines[_batchId].currentPhase = Phase.Failed;
        medicines[_batchId].isAuthentic = false;
        emit MedicineFailed(_batchId);
    }

    function verifyMedicine(string memory _batchId) public view returns (
        bool exists,
        string memory name,
        string memory batchId,
        string memory manufacturer,
        string memory expiryDate,
        uint phase,
        bool isAuthentic,
        uint blockNumber
    ) {
        MedicineRecord memory med = medicines[_batchId];
        return (
            med.exists, med.name, med.batchId, med.manufacturer,
            med.expiryDate, uint(med.currentPhase), med.isAuthentic, med.blockNumber
        );
    }

    function isManufacturer(address _addr) public view returns (bool) {
        return authorizedManufacturers[_addr];
    }
}