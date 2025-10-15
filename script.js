// --- CONFIGURATION ---
const CONTRACT_ADDRESS = "0xAf9baBdfEa98aF41D07A6d55D55C1360db6463bd";
const ABI = [
	{
		"inputs": [],
		"name": "endVoting",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "string[]",
				"name": "_candidates",
				"type": "string[]"
			},
			{
				"internalType": "address",
				"name": "initialOwner",
				"type": "address"
			}
		],
		"stateMutability": "nonpayable",
		"type": "constructor"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "owner",
				"type": "address"
			}
		],
		"name": "OwnableInvalidOwner",
		"type": "error"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "account",
				"type": "address"
			}
		],
		"name": "OwnableUnauthorizedAccount",
		"type": "error"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "address",
				"name": "previousOwner",
				"type": "address"
			},
			{
				"indexed": true,
				"internalType": "address",
				"name": "newOwner",
				"type": "address"
			}
		],
		"name": "OwnershipTransferred",
		"type": "event"
	},
	{
		"inputs": [],
		"name": "renounceOwnership",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "startVoting",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "newOwner",
				"type": "address"
			}
		],
		"name": "transferOwnership",
		"outputs": [],
		"stateMutability": "nonpayable",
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
		"inputs": [],
		"name": "currentState",
		"outputs": [
			{
				"internalType": "enum Voting.State",
				"name": "",
				"type": "uint8"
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
		"inputs": [],
		"name": "owner",
		"outputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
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

// --- STATE VARIABLES ---
let provider, signer, contract;
let chartInstance = null;
const stateEnum = { 0: 'Ready', 1: 'Voting', 2: 'Closed' };

// --- UI ELEMENTS ---
const connectionStatusEl = document.getElementById('connection-status');
const connectionTextEl = document.getElementById('connection-text');
const walletAddressEl = document.getElementById('wallet-address');
const actionPanel = document.getElementById('action-panel');
const resultsPanel = document.getElementById('results-panel');
const statusDiv = document.getElementById('status');

// --- INITIALIZATION ---
window.onload = async () => {
    if (!window.ethereum) return alert("Please install MetaMask!");
    try {
        provider = new ethers.BrowserProvider(window.ethereum);
        await provider.send("eth_requestAccounts", []);
        signer = await provider.getSigner();
        contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);
        
        updateConnectionStatus(signer);
        checkElectionState();
        setInterval(checkElectionState, 15000); // Re-check state every 15 seconds
    } catch (e) {
        console.error("Initialization failed:", e);
        actionPanel.innerHTML = `<div class="error-text">Could not connect to contract. Verify the address and ABI.</div>`;
    }
};

// --- STATE MANAGEMENT ---
async function checkElectionState() {
    try {
        const stateIndex = await contract.currentState();
        const currentState = stateEnum[Number(stateIndex)];
        
        console.log(`Current Election State: ${currentState}`);

        switch (currentState) {
            case 'Ready':
                renderReadyUI();
                break;
            case 'Voting':
                renderVotingUI();
                break;
            case 'Closed':
                renderClosedUI();
                break;
        }
    } catch (e) {
        console.error("Could not fetch election state:", e);
    }
}

// --- UI RENDERING FUNCTIONS ---
function renderReadyUI() {
    actionPanel.innerHTML = `
        <h4>Voting Has Not Started</h4>
        <p>The election is currently in a standby state. The contract owner must start the voting period from the Remix admin panel.</p>
        <button disabled>Voting Inactive</button>`;
    resultsPanel.innerHTML = `
        <h4>Results Are Sealed</h4>
        <p>Results will be available for tabulation once the voting period has concluded.</p>
        <i class="fas fa-lock huge-icon"></i>`;
}

async function renderVotingUI() {
    const hasVoted = await contract.hasVoted(signer.address);
    if (hasVoted) {
        actionPanel.innerHTML = `
            <h4>Your Vote is Cast</h4>
            <p>You have successfully participated in this election. Thank you.</p>
            <div class="vote-success-icon"><i class="fas fa-check-circle"></i></div>`;
    } else {
        const candidates = await getCandidates();
        actionPanel.innerHTML = `
            <select id="candidateSelect">
                ${candidates.map(c => `<option value="${c}">${c}</option>`).join('')}
            </select>
            <button onclick="vote()">
                <i class="fas fa-paper-plane"></i> Submit Vote
            </button>`;
    }
    resultsPanel.innerHTML = `
        <h4>Voting is Live</h4>
        <p>Results are sealed to ensure a fair election process and will be revealed after voting concludes.</p>
        <i class="fas fa-lock huge-icon"></i>`;
}

async function renderClosedUI() {
    actionPanel.innerHTML = `
        <h4>Voting Has Ended</h4>
        <p>The voting period is now closed. No more votes can be cast.</p>
        <button disabled>Voting Closed</button>`;
    resultsPanel.innerHTML = `<div class="chart-container"><canvas id="resultsChart"></canvas></div>`;
    
    const candidates = await getCandidates();
    const votesPromises = candidates.map(c => contract.getVotes(c));
    const votesBigNumbers = await Promise.all(votesPromises);
    const votes = votesBigNumbers.map(v => Number(v));
    
    renderChart(candidates, votes);
}

// --- ACTION & HELPER FUNCTIONS ---

// THIS IS THE MISSING FUNCTION
async function vote() {
    const candidateSelectEl = document.getElementById('candidateSelect');
    const candidate = candidateSelectEl.value;
    statusDiv.className = 'status-loading';
    statusDiv.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting vote... Please confirm in MetaMask.';

    try {
        const tx = await contract.vote(candidate);
        statusDiv.innerHTML = '<i class="fas fa-hourglass-half"></i> Transaction sent! Waiting for confirmation...';
        await tx.wait();

        statusDiv.className = 'status-success';
        statusDiv.innerHTML = '<i class="fas fa-check-circle"></i> Voted successfully!';
        
        // After a successful vote, redraw the UI. It will now show the "Vote is Cast" message.
        await checkElectionState(); 

    } catch (e) {
        const errorMessage = e.reason || "Transaction failed or was rejected by user.";
        // The error pop-up you wanted
        alert(`Vote Failed: ${errorMessage}`); 
        
        statusDiv.className = 'status-error';
        statusDiv.innerHTML = `<i class="fas fa-exclamation-circle"></i> Error: ${errorMessage}`;
        console.error(e);
    }
}

async function getCandidates() {
    let i = 0, candidates = [];
    while (true) {
        try { candidates.push(await contract.candidates(i++)); } catch { break; }
    }
    return candidates;
}

function updateConnectionStatus(signer) {
    const address = signer.address;
    connectionStatusEl.className = 'connection-status connected';
    connectionTextEl.innerText = 'Connected';
    walletAddressEl.innerText = `(${address.substring(0, 6)}...${address.substring(address.length - 4)})`;
}

// THIS IS THE OTHER MISSING FUNCTION
function renderChart(labels, data) {
    const resultsChartEl = document.getElementById('resultsChart');
    if (!resultsChartEl) return; // Don't try to render if the canvas isn't there
    
    if (chartInstance) {
        chartInstance.destroy();
    }
    chartInstance = new Chart(resultsChartEl.getContext('2d'), {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: '# of Votes',
                data: data,
                backgroundColor: 'rgba(0, 168, 255, 0.6)',
                borderColor: 'rgba(0, 168, 255, 1)',
                borderWidth: 1
            }]
        },
        options: {
            maintainAspectRatio: false,
            scales: {
                y: { beginAtZero: true, ticks: { color: 'var(--text-muted)', stepSize: 1 }, grid: { color: 'var(--border-color)' } },
                x: { ticks: { color: 'var(--text-color)' }, grid: { color: 'transparent' } }
            },
            plugins: {
                legend: { display: false },
                title: { display: true, text: 'Final Election Results', color: 'var(--text-color)', font: { size: 16 } }
            }
        }
    });
}