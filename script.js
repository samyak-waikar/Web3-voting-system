// Replace with your contract's address
const CONTRACT_ADDRESS = "0x96ea15225506Da35d9cE8e58976928C6fd5485Ac";

// Replace with your contract's ABI (correctly formatted without outer array)
const ABI = [
	{
		"inputs": [
			{
				"internalType": "string[]",
				"name": "_candidates",
				"type": "string[]"
			}
		],
		"stateMutability": "nonpayable",
		"type": "constructor"
	},
	{
		"inputs": [
			{
				"internalType": "string",
				"name": "candidate",
				"type": "string"
			}
		],
		"name": "vote",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"name": "candidates",
		"outputs": [
			{
				"internalType": "string",
				"name": "",
				"type": "string"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "string",
				"name": "candidate",
				"type": "string"
			}
		],
		"name": "getVotes",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"name": "hasVoted",
		"outputs": [
			{
				"internalType": "bool",
				"name": "",
				"type": "bool"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "string",
				"name": "",
				"type": "string"
			}
		],
		"name": "votesReceived",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	}
];

let provider, signer, contract;

window.onload = async function() {
    if (window.ethereum) {
        provider = new ethers.BrowserProvider(window.ethereum);
        await window.ethereum.request({ method: 'eth_requestAccounts' });
        signer = await provider.getSigner();
        contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);
        loadCandidates();
    } else {
        alert("Please install MetaMask!");
    }
};

async function loadCandidates() {
    let i = 0;
    let candidates = [];
    while (true) {
        try {
            let name = await contract.candidates(i);
            candidates.push(name);
            i++;
        } catch (e) {
            console.error("Error fetching candidate at index", i, e);
            break;
        }
    }
    if(candidates.length === 0){
        document.getElementById("candidateSelect").innerHTML = "<option>No candidates found</option>";
        return;
    }
    let select = document.getElementById("candidateSelect");
    select.innerHTML = "";
    candidates.forEach(c => {
        let opt = document.createElement("option");
        opt.value = c;
        opt.text = c;
        select.appendChild(opt);
    });
    loadResults(candidates);
}

async function vote() {
    let select = document.getElementById("candidateSelect");
    let candidate = select.value;
    document.getElementById("status").innerText = "Submitting vote...";
    try {
        let tx = await contract.vote(candidate);
        await tx.wait();
        document.getElementById("status").innerText = "Voted successfully!";
    } catch (e) {
        document.getElementById("status").innerText = e.message;
    }
    loadResults();
}

async function loadResults(candidates) {
    if (!candidates) {
        let i = 0;
        candidates = [];
        while (true) {
            try {
                let name = await contract.candidates(i);
                candidates.push(name);
                i++;
            } catch {
                break;
            }
        }
    }
    let results = document.getElementById("results");
    results.innerHTML = "";
    for (let c of candidates) {
        let votes = await contract.getVotes(c);
        let li = document.createElement('li');
        li.innerText = `${c}: ${votes} votes`;
        results.appendChild(li);
    }
}
