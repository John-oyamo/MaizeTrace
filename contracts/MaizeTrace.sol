
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract MaizeTrace {

    string public projectName = "MaizeTrace";

    address public owner;

    enum Role {
        None,
        Farmer,
        Transporter,
        Warehouse,
        Processor,
        Retailer,
        Inspector
    }

    mapping(address => Role) public userRoles;

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can perform this action");
        _;
    }

    modifier onlyRole(Role _role) {
        require(userRoles[msg.sender] == _role, "Unauthorized user role");
        _;
    }

    function assignRole(
        address _user,
        Role _role
    ) public onlyOwner {

        require(_user != address(0), "Invalid address");
        require(_role != Role.None, "Invalid role");

        userRoles[_user] = _role;
    }



    uint256 public nextBatchId;

    struct Batch {
        uint256 id;
        address farmer;
        string product;
        string origin;
        string harvestDate;
        uint256 quantityKg;
        bool exists;
    }

    mapping(uint256 => Batch) public batches;

    constructor() {
        owner = msg.sender;
        nextBatchId = 1;
    }

    function registerBatch(
        string memory _product,
        string memory _origin,
        string memory _harvestDate,
        uint256 _quantityKg
    ) public onlyRole(Role.Farmer) {

        require(_quantityKg > 0, "Quantity must be greater than zero");

        uint256 batchId = nextBatchId;

        batches[batchId] = Batch({
            id: batchId,
            farmer: msg.sender,
            product: _product,
            origin: _origin,
            harvestDate: _harvestDate,
            quantityKg: _quantityKg,
            exists: true
        });

        nextBatchId++;
    }

    struct SupplyChainEvent {
        address actor;
        string action;
        string location;
        string notes;
        uint256 timestamp;
    }

    mapping(uint256 => SupplyChainEvent[]) private batchHistory;

  
    function addSupplyChainEvent(
        uint256 _batchId,
        string memory _action,
        string memory _location,
        string memory _notes
    ) public {

        require(batches[_batchId].exists, "Batch does not exist");

        Role role = userRoles[msg.sender];

        require(
            role == Role.Farmer ||
            role == Role.Transporter ||
            role == Role.Warehouse ||
            role == Role.Processor ||
            role == Role.Retailer ||
            role == Role.Inspector,
            "Unauthorized participant"
        );

        require(bytes(_action).length > 0, "Action is required");

        batchHistory[_batchId].push(
            SupplyChainEvent({
                actor: msg.sender,
                action: _action,
                location: _location,
                notes: _notes,
                timestamp: block.timestamp
            })
        );
    }


    function getBatchHistory(
        uint256 _batchId
    ) public view returns (SupplyChainEvent[] memory) {

        require(batches[_batchId].exists, "Batch does not exist");

        return batchHistory[_batchId];
    }

}
