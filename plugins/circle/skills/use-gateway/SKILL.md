---
name: use-gateway
description: "Integrate Circle Gateway to hold a unified USDC balance across multiple blockchains and transfer USDC instantly (<500ms). Use when: enabling chain-agnostic user experiences, low-latency transfers, capital pooled across chains, or consolidated crosschain balances. Triggers on: Gateway, unified balance, crosschain USDC, instant transfer, chain abstraction, Gateway Wallet, Gateway Minter, gatewayMint, burn intent, crosschain liquidity, payment routing, capital efficiency, permissionless transfer."
---

## Overview
Circle Gateway provides a unified USDC balance across multiple blockchains with instant (<500ms) crosschain transfers. Users deposit USDC into a Gateway Wallet on any supported chain, then burn on a source chain and mint on a destination chain without waiting for source chain finality.

## Prerequisites / Setup
Gateway is a contract-level integration -- there is no SDK to install. You interact directly with Gateway Wallet and Gateway Minter contracts on-chain, and the Gateway REST API for attestations.

You must read and refer to `references/config.md` for chain-specific contract addresses, ABIs, Gateway API URLs, domain IDs, and setup details.

### Key Addresses
**EVM Mainnet (All Chains)**
- Gateway Wallet: `0x77777777Dcc4d5A8B6E418Fd04D8997ef11000eE`
- Gateway Minter: `0x2222222d7164433c4C09B0b0D809a9b52C04C205`

**EVM Testnet (All Chains)**
- Gateway Wallet: `0x0077777d7EBA4688BDeF3E311b846F25870A19B9`
- Gateway Minter: `0x0022222ABE238Cc2C7Bb1f21003F0a260052475B`

**Solana Devnet**
- Gateway Wallet: `GATEwdfmYNELfp5wDmmR6noSr2vHnAfBPMm2PvCzX5vu`
- Gateway Minter: `GATEmKK2ECL1brEngQZWCgMWPbvrEYqsV6u29dAaHavr`

### Domain IDs (Testnet)
| Chain | Domain |
|-------|--------|
| Ethereum Sepolia | 0 |
| Avalanche Fuji | 1 |
| OP Sepolia | 2 |
| Arbitrum Sepolia | 3 |
| Solana Devnet | 5 |
| Base Sepolia | 6 |
| Polygon Amoy | 7 |
| Arc Testnet | 26 |

### Transfer Flow
1. **Deposit** -- User deposits USDC to Gateway Wallet on any chain
2. **Create burn intent** -- Specify source domain, destination domain, recipient, and amount
3. **Sign** -- EIP-712 for EVM sources, Ed25519 for Solana sources
4. **Submit to Gateway API** -- POST burn intent, receive attestation
5. **Mint on destination** -- Call `gatewayMint` with attestation on the destination chain

## Implementation Patterns
READ the reference files for the scenario(s) that apply. All vanilla EVM examples use `wagmi@^3`.

- `references/deposit-evm.md` -- deposit USDC on EVM via browser wallet
- `references/evm-to-evm.md` -- burn on EVM, mint on EVM (EIP-712 sign + `gatewayMint`)
- `references/evm-to-solana.md` -- burn on EVM, mint on Solana
- `references/solana-to-evm.md` -- burn on Solana, mint on EVM

## Rules

### Security Rules
- NEVER hardcode, commit, or log secrets. ALWAYS use environment variables.
- NEVER modify EIP-712 type definitions or Solana signing payloads from the reference files -- use them **exactly as written**.
- NEVER use a raw Solana wallet address as `destinationRecipient` -- it MUST be a USDC token account (ATA).
- NEVER sign Solana burn intents without prefixing the payload with 16 bytes (`0xff` + 15 zero bytes).
- ALWAYS require explicit user confirmation before executing transfers. NEVER auto-execute on mainnet.
- ALWAYS warn when targeting mainnet or exceeding safety thresholds (e.g., >100 USDC).

### Best Practices
- NEVER omit `sourceDomain` and `destinationDomain` -- every transfer requires both.
- NEVER use 18 decimals for USDC. ALWAYS use 6 decimals (`parseUnits(amount, 6)`).
- ALWAYS default to testnet. Require explicit user confirmation before targeting mainnet.

## Alternatives
- Trigger `bridge-stablecoin` skill for simple point-to-point transfers without a unified balance.
- Use Gateway when you need instant (<500ms) transfers, unified balance, or capital efficiency across chains.

WARNING: Solana wallet compatibility is limited. Only Solflare supports signing arbitrary messages for Gateway burn intents.

## Reference Links
- [Circle Developer Docs](https://developers.circle.com/llms.txt)

---

DISCLAIMER: This skill is provided "as is" without warranties, is subject to the [Circle Developer Terms](https://console.circle.com/legal/developer-terms), and output generated may contain errors and/or include fee configuration options (including fees directed to Circle); additional details are in the repository [README](https://github.com/circlefin/skills/blob/master/README.md).
