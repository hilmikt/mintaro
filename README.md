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

# The Graph subgraph endpoint (Polygon Amoy deployment)
NEXT_PUBLIC_SUBGRAPH_URL=https://api.studio.thegraph.com/query/YOUR_SUBGRAPH_ID

# If your endpoint requires auth, set ONE of the following:
# 1) Full Authorization header value (recommended when your gateway expects it)
# NEXT_PUBLIC_SUBGRAPH_AUTHORIZATION=Bearer YOUR_TOKEN
# 2) Just the bearer token; the client will prefix with "Bearer "
# NEXT_PUBLIC_SUBGRAPH_BEARER_TOKEN=YOUR_TOKEN
# 3) The Graph Studio query key (client sends as x-api-key)
# NEXT_PUBLIC_SUBGRAPH_API_KEY=your_graph_studio_query_key
```

The profile API supports both web3.storage and Lighthouse (Filecoin). If `NEXT_PUBLIC_PROFILE_STORAGE_PROVIDER` is not set and no `WEB3_STORAGE_TOKEN` is present, it will fall back to Lighthouse when `LIGHTHOUSE_API_KEY` is configured. Each wallet keeps its returned CID locally so the profile can be rehydrated on reconnect without a centralized database.

## Contracts: Filecoin Calibration deployment

1. Install deps and copy the env template:

   ```bash
   pnpm install
   cd contracts
   cp .env.example .env
   ```

2. Edit `contracts/.env` with your deployer key and optional RPC overrides.
   Make sure the wallet is funded with test FIL on the Calibration network.

3. Compile and deploy both Escrow + Reputation contracts to Calibration:

   ```bash
   pnpm hardhat compile
   pnpm hardhat run scripts/deploy.js --network filecoinCalibration
   ```

   The script prints the deployed addresses; store them in your front-end
   configuration or subgraph as needed.

4. To deploy to Polygon Amoy instead, change `--network` to `amoy`. Both
   networks share the same deploy script.

## The Graph integration

- Update the contracts' addresses inside `subgraph/subgraph.yaml` once you redeploy.
- Run `pnpm graph deploy ...` (per your subgraph setup) so the endpoint above stays fresh.
- The frontend pages `/gigs` (freelancers) and `/jobs` (clients) query the subgraph directly
  to present live escrow activity and reputation stats.
