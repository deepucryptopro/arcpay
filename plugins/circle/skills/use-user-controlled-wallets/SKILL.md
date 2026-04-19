---
name: use-user-controlled-wallets
description: "Build non-custodial wallets where end users retain control of their private keys via Circle's user-controlled wallets SDK. Supports Google, Apple, Facebook social login, email OTP, and PIN authentication with MPC-based key management. Triggers on: user-controlled wallets, embedded wallet, social login wallet, email OTP wallet, PIN wallet, w3s-pw-web-sdk, challenge execution, executeChallenge, non-custodial wallet, MPC wallet, userToken, deviceToken."
---

User-controlled wallets are non-custodial wallets where end users maintain control over their private keys and assets. Users authorize all sensitive operations through a challenge-response model. Multi-chain support includes EVM chains, Solana, and Aptos.

### Installation
```bash
npm install @circle-fin/user-controlled-wallets@latest @circle-fin/w3s-pw-web-sdk@latest vite-plugin-node-polyfills
```

### Vite Configuration
The SDKs depend on Node.js built-ins. Add `vite-plugin-node-polyfills` to your Vite config:

```typescript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { nodePolyfills } from "vite-plugin-node-polyfills";

export default defineConfig({
  plugins: [react(), nodePolyfills()],
});
```

### Environment Variables
```bash
# Backend
CIRCLE_API_KEY=          # Circle API key

# Frontend
CIRCLE_APP_ID=           # App ID from Wallets > User Controlled > Configurator
```

### Account Types
- **EOA**: No creation fees, higher TPS, broadest chain support (EVM, Solana, Aptos). Requires native tokens for gas.
- **SCA**: ERC-4337 account abstraction. Gas sponsorship via Circle Gas Station, batch operations. EVM-only. Avoid on Ethereum mainnet; use on L2s.

### Full-Stack Architecture
1. **Backend** -- Handles Circle API calls using `@circle-fin/user-controlled-wallets`. The API key lives here.
2. **Frontend** -- Handles user interaction using `@circle-fin/w3s-pw-web-sdk`. Executes challenges and manages auth flows.

### Challenge-Response Model
1. Backend creates the operation via Circle API -> Circle returns a `challengeId`
2. Frontend calls `sdk.setAuthentication({ userToken, encryptionKey })` then `sdk.execute(challengeId, callback)` -> user approves via Circle's hosted UI
3. Callback fires with result or error

### Authentication Methods
| Method | How `userToken` Is Obtained |
|--------|----------------------------|
| PIN | Backend calls `createUserToken({ userId })` (60 min expiry) |
| Email OTP | SDK login callback after OTP verification |
| Social Login | SDK login callback after OAuth redirect |

## Implementation Patterns
You **must** read the corresponding reference files before implementing.

- **Create Wallet with PIN**: READ `references/create-wallet-pin.md`
- **Create Wallet with Social Login**: READ `references/create-wallet-social-login.md`
- **Create Wallet with Email OTP**: READ `references/create-wallet-email-otp.md`
- **Send Transaction**: READ `references/send-transaction.md`

## Error Handling
| Error Code | Meaning | Action |
|------------|---------|--------|
| 155106 | User already initialized | Fetch existing wallets instead |
| 155104 | Invalid user token | Re-authenticate (token expired) |
| 155101 | Invalid device token / User not found | Re-create device token or user |
| 155130 | OTP token expired | Request new OTP |
| 155131 | OTP token invalid | Request new OTP |

## Rules

### Security Rules
- NEVER hardcode, commit, or log secrets (API keys, encryption keys). ALWAYS use environment variables.
- ALWAYS implement both backend and frontend. The API key MUST stay server-side.
- ALWAYS require explicit user confirmation before executing transfers. NEVER auto-execute on mainnet.
- ALWAYS warn when targeting mainnet or exceeding safety thresholds (e.g., >100 USDC).
- ALWAYS store `userToken` and `encryptionKey` in httpOnly cookies (not localStorage) in production.

### Best Practices
- ALWAYS read the correct reference files before implementing.
- ALWAYS call `sdk.getDeviceId()` after init and `sdk.setAuthentication({ userToken, encryptionKey })` before `sdk.execute()`.
- NEVER use SCA on Ethereum mainnet (high gas). Use EOA on mainnet, SCA on L2s.
- ALWAYS use cookies (not React state) for social login flows to persist tokens across OAuth redirects.
- ALWAYS default to testnet. Require explicit user confirmation before targeting mainnet.

## Alternatives
- Use `use-modular-wallets` skill for passkey-based smart accounts with ERC-4337 and ERC-6900.
- Use `use-developer-controlled-wallets` skill when your application needs full custody without user interaction.

## Reference Links
- [Circle Developer Docs](https://developers.circle.com/llms.txt)

---

DISCLAIMER: This skill is provided "as is" without warranties, is subject to the [Circle Developer Terms](https://console.circle.com/legal/developer-terms), and output generated may contain errors and/or include fee configuration options (including fees directed to Circle); additional details are in the repository [README](https://github.com/circlefin/skills/blob/master/README.md).
