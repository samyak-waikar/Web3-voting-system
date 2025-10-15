# Web3 Voting DApp

A simple decentralized voting application built with Solidity and Web3.

## Features
- Deploys a voting smart contract on the Sepolia testnet.
- One vote allowed per address.
- Frontend built with HTML and JavaScript using ethers.js.
- Connects via MetaMask wallet.

## Setup

1. Install MetaMask browser extension and connect to Sepolia test network.
2. Deploy the `Voting.sol` contract using Remix on Sepolia.
3. Update the `CONTRACT_ADDRESS` and `ABI` in `script.js` with your deployed contract info.
4. Serve the frontend using a local server (e.g., VSCode Live Server or `npx http-server`).
5. Open `index.html` in the browser, connect MetaMask, and start voting!

## How to Vote

- Select a candidate in the dropdown menu.
- Click the "Vote" button to cast your vote.
- View live voting results below.

## Notes

- Each address can only vote once.
- Make sure your wallet has Sepolia ETH to pay for transactions.

---


