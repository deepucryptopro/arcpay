---
name: use-modular-wallets
description: "Build crypto wallets using Circle Modular Wallets SDK with passkey authentication, gasless transactions, and extensible module architecture. Use when: creating crypto wallets with passkey-based (WebAuthn) registration and login, sending gasless transactions using Circle Gas Station paymaster, batching multiple transactions into a single user operation, implementing passkey recovery. Triggers on: modular wallet, smart account, MSCA, passkey authentication, WebAuthn, gasless, paymaster, Gas Station, bundler client, user operation, userOp, ERC-4337, ERC-6900, account abstraction, toCircleSmartAccount, toPasskeyTransport, toModularTransport, sendUserOperation, batch transactions, passkey recovery."
---

Modular Wallets are flexible smart contract accounts (MSCAs) that extend functionality through installable modules. Built on ERC-4337 (account abstraction) and ERC-6900 (modular smart contract framework), they support passkey authentication, gasless transactions, batch operations, and custom logic modules. MSCAs are lazily deployed -- gas fees for account creation are deferred until the first outbound transaction.

### Installation
```bash
npm install @circle-fin/modular-wallets-core viem
```

For passkey recovery:
```bash
npm install bip39
```

### Environment Variables
```
CLIENT_KEY=     # Circle Console client key for app identification
CLIENT_URL=     # Circle Client URL (e.g., https://modular-sdk.circle.com/v1/rpc/w3s/buidl)
```

Before using the SDK, complete the [Console Setup](https://developers.circle.com/wallets/modular/console-setup):
1. Create a Client Key in the Circle Console
2. Configure the Passkey Domain (passkeys are domain-bound)
3. Retrieve the Client URL

### Supported Chains
| Chain | Mainnet | Testnet |
|-------|---------|---------|
| Arbitrum | Yes | Yes |
| Avalanche | Yes | Yes |
| Base | Yes | Yes |
| Monad | Yes | Yes |
| Optimism | Yes | Yes |
| Polygon | Yes | Yes |
| Unichain | Yes | Yes |

MSCAs are NOT supported on Solana, Aptos, NEAR, or Ethereum mainnet.

## Core Concepts
- **MSCA** -- Smart contract accounts extended with installable modules. Ownership can be single owner, multi-owner, passkeys, or multi-sig.
- **Passkey transport vs Modular transport** -- `toPasskeyTransport` handles WebAuthn credential operations. `toModularTransport` handles bundler and public RPC calls for a specific chain.
- **Gas sponsorship** -- Pass `paymaster: true` to sponsor gas via Circle Gas Station.
- **Batch operations** -- Multiple calls combined into a single user operation via `calls` array.
- **USDC uses 6 decimals** -- Use `parseUnits(value, 6)`, not 18.

## Implementation Patterns
READ the corresponding reference based on the user's request:

- `references/circle-smart-account.md` -- Passkey registration/login, smart account creation, gasless USDC transfers, batch operations
- `references/passkey-recovery.md` -- BIP-39 mnemonic recovery setup and execution when a passkey is lost

## Rules

### Security Rules
- NEVER hardcode, commit, or log secrets (client keys, private keys). ALWAYS use environment variables.
- ALWAYS store mnemonic recovery backups outside the repository root. NEVER commit recovery phrases.
- NEVER hardcode passkey credentials -- always persist P256Credential to httpOnly cookies (not localStorage) in production.
- NEVER reuse a recovery mnemonic phrase across multiple accounts.
- ALWAYS require explicit user confirmation before executing transfers. NEVER auto-execute on mainnet.
- ALWAYS warn when targeting mainnet or exceeding safety thresholds (e.g., >100 USDC).

### Best Practices
- ALWAYS read the correct reference files before implementing.
- NEVER use Modular Wallets on Ethereum mainnet, Solana, Aptos, or NEAR.
- ALWAYS append the chain-specific path segment to the client URL for `toModularTransport`.
- ALWAYS use `parseUnits(value, 6)` for USDC amounts.
- ALWAYS pass `paymaster: true` to sponsor gas via Circle Gas Station.
- ALWAYS complete Circle Console Setup before using the SDK.
- ALWAYS default to testnet. Require explicit user confirmation before targeting mainnet.

## Alternatives
- Trigger `use-developer-controlled-wallets` when your application needs full custody without user interaction.
- Trigger `use-user-controlled-wallets` when end users should custody their own keys via social login, email OTP, or PIN.

## Reference Links
- [Circle Developer Docs](https://developers.circle.com/llms.txt)

---

DISCLAIMER: This skill is provided "as is" without warranties, is subject to the [Circle Developer Terms](https://console.circle.com/legal/developer-terms), and output generated may contain errors and/or include fee configuration options (including fees directed to Circle); additional details are in the repository [README](https://github.com/circlefin/skills/blob/master/README.md).
