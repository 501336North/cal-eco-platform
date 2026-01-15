# Technical Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              CLIENT LAYER                                │
├─────────────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐                   │
│  │   MetaMask   │  │ WalletConnect│  │Coinbase Wallet│                   │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘                   │
│         └──────────────────┼──────────────────┘                          │
│                            ▼                                             │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │                    React Frontend (TypeScript)                    │    │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │    │
│  │  │MetmaskContext│  │ AuthContext │  │    React Router v6      │  │    │
│  │  └─────────────┘  └─────────────┘  └─────────────────────────┘  │    │
│  └─────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                    HTTP/REST + WebSocket (Socket.IO)
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                              SERVER LAYER                                │
├─────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │                    Express.js Backend (Node.js)                   │    │
│  │                                                                   │    │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────────┐ │    │
│  │  │  Routes  │──│Controllers│──│ Services │──│  Middleware      │ │    │
│  │  └──────────┘  └──────────┘  └──────────┘  └──────────────────┘ │    │
│  │       │                            │              │              │    │
│  │       ▼                            ▼              ▼              │    │
│  │  ┌──────────┐              ┌──────────┐  ┌──────────────────┐   │    │
│  │  │ Socket.IO│              │Mock Data │  │ Auth (JWT)       │   │    │
│  │  │ Service  │              │ Service  │  │ Error Handler    │   │    │
│  │  └──────────┘              └──────────┘  │ Webhook Verify   │   │    │
│  │                                          └──────────────────┘   │    │
│  └─────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                           BLOCKCHAIN LAYER                               │
├─────────────────────────────────────────────────────────────────────────┤
│  ┌──────────────────────┐  ┌──────────────────────┐                     │
│  │  Polygon Mumbai      │  │  Chainlink Oracle    │                     │
│  │  (Testnet)           │  │  (Price Feeds)       │                     │
│  │                      │  │                      │                     │
│  │  - Prediction V1     │  │  - EAC Aggregator    │                     │
│  │  - Token Contracts   │  │    Proxy             │                     │
│  └──────────────────────┘  └──────────────────────┘                     │
└─────────────────────────────────────────────────────────────────────────┘
```

## Frontend Architecture

### Directory Structure
```
src/
├── components/          # React components
│   ├── Router.tsx       # Route definitions with guards
│   ├── PublicRoutes.tsx # Unauthenticated routes
│   └── PrivateRoutes.tsx# Authenticated routes
├── contexts/            # React Context providers
│   ├── AuthContextProvider.tsx
│   └── MetmaskContextProvider.tsx
├── connectors/          # Web3 wallet connectors
│   ├── metaMask.ts
│   ├── walletConnect.ts
│   └── coinbaseWallet.ts
├── services/            # API communication
│   └── axios.service.ts # Centralized HTTP client
├── contract/            # Smart contract ABIs
│   └── abi/
└── constants/           # Configuration constants
```

### State Management Pattern
```
App.tsx
  └── Web3ReactProvider (wallet state)
        └── MetmaskContextProvider (blockchain interactions)
              └── AuthContextProvider (user auth state)
                    └── Router (route components)
```

### Key Design Decisions

| Decision | Rationale |
|----------|-----------|
| React Context over Redux | Simpler for current scope, less boilerplate |
| web3-react v8 beta | Modern hooks-based wallet integration |
| TypeScript | Type safety for complex blockchain data |
| Axios interceptors | Centralized auth token injection |

## Backend Architecture

### Directory Structure
```
backend/
├── app.js               # Express app initialization
├── config.js            # Environment configuration
├── routes/              # API route definitions
│   ├── routes.js        # Main router (mounts all routes)
│   ├── auth.routes.js   # /api/v1/auth/*
│   ├── users.routes.js  # /api/v1/users/*
│   ├── staking.routes.js
│   └── ...
├── controllers/         # Business logic handlers
│   ├── register.controller.js
│   ├── admin.controller.js
│   └── webhook.controller.js
├── middleware/          # Express middleware
│   ├── auth.middleware.js    # JWT verification
│   └── error.middleware.js   # Global error handler
├── services/            # Background services
│   ├── mockData.service.js   # In-memory data store
│   ├── socket.service.js     # Real-time events
│   └── cron.service.js       # Scheduled tasks
└── utils/               # Utilities
    └── logger.js
```

### API Versioning Strategy
```
/api/                    # Legacy routes (backward compatibility)
├── /userregister
├── /busddeposit
└── ...

/api/v1/                 # Versioned API (new development)
├── /auth/login
├── /auth/register
├── /users/me
├── /staking/...
└── /webhooks/...
```

### Authentication Flow
```
1. User connects wallet (MetaMask/WalletConnect)
2. Frontend sends wallet signature to /api/v1/auth/login
3. Backend verifies signature, returns JWT
4. JWT stored in localStorage
5. Axios interceptor attaches JWT to all requests
6. Backend middleware validates JWT on protected routes
7. On 401, frontend clears token and redirects to login
```

### Data Flow
```
Request → Routes → Controller → Service → Response
                       ↓
              Middleware (Auth, Validation)
                       ↓
              Error Handler (if error)
```

## Security Architecture (Post-Hardening)

### Defense Layers
```
┌─────────────────────────────────────────┐
│ Layer 1: Network Security               │
│ - CORS whitelist (explicit origins)     │
│ - Helmet.js headers                     │
│ - Body size limits (10kb)               │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│ Layer 2: Authentication                 │
│ - JWT with configurable secret          │
│ - Bearer token + legacy format support  │
│ - Role-based access (user/admin)        │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│ Layer 3: Input Validation               │
│ - Path traversal prevention             │
│ - Financial input validation            │
│ - Webhook signature verification        │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│ Layer 4: Error Handling                 │
│ - Stack trace filtering                 │
│ - Generic error messages in production  │
│ - Sensitive field redaction             │
└─────────────────────────────────────────┘
```

## Real-Time Architecture

### Socket.IO Event Flow
```
Server                              Client
   │                                   │
   │←── connection ────────────────────│
   │                                   │
   │──── price-update ────────────────→│
   │──── round-started ───────────────→│
   │──── round-ended ─────────────────→│
   │──── balance-updated ─────────────→│
   │                                   │
   │←── disconnect ────────────────────│
```

## Deployment Architecture (Recommended)

```
┌─────────────────────────────────────────────────────────────────────┐
│                         Production Setup                             │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐      │
│  │   CDN    │───→│  Nginx   │───→│  Node.js │───→│PostgreSQL│      │
│  │(Frontend)│    │(Reverse  │    │ (Backend)│    │ (Data)   │      │
│  └──────────┘    │  Proxy)  │    └──────────┘    └──────────┘      │
│                  └──────────┘           │                           │
│                                         ▼                           │
│                                  ┌──────────┐                       │
│                                  │  Redis   │                       │
│                                  │ (Cache)  │                       │
│                                  └──────────┘                       │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

## Technical Debt Summary

| Area | Current State | Target State |
|------|---------------|--------------|
| Data Store | In-memory mock | PostgreSQL + migrations |
| Caching | None | Redis for sessions/rates |
| API Docs | None | OpenAPI/Swagger spec |
| Logging | Console only | Structured logging (ELK) |
| Monitoring | None | APM + metrics (Datadog/New Relic) |
| CI/CD | None | GitHub Actions + automated deploys |
