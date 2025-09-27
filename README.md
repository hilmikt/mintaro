# mintaro
Mintaro: Web3 freelance platform MVP - trustless escrow, reputation system, and governance-ready architecture. Built for ETHGlobal, evolving into the production foundation.

## Frontend environment variables

Create `frontend/.env.local` with the following keys:

```
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_walletconnect_id
# Choose at least one storage provider
WEB3_STORAGE_TOKEN=your_web3_storage_api_token
LIGHTHOUSE_API_KEY=your_lighthouse_api_key

# Optional: pick which provider the UI uses (web3 | lighthouse)
NEXT_PUBLIC_PROFILE_STORAGE_PROVIDER=web3
```

The profile API supports both web3.storage and Lighthouse (Filecoin). If `NEXT_PUBLIC_PROFILE_STORAGE_PROVIDER` is not set and no `WEB3_STORAGE_TOKEN` is present, it will fall back to Lighthouse when `LIGHTHOUSE_API_KEY` is configured. Each wallet keeps its returned CID locally so the profile can be rehydrated on reconnect without a centralized database.
