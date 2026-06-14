# On-Chain Address Directory

> **Network:** Solana Mainnet-Beta (unless noted)  
> **Solscan:** `https://solscan.io/account/<ADDRESS>`

Central reference for program IDs, protocol accounts, token mints, pools, and per-pool custody/market PDAs cited across API, SDK, and CLI docs.

---

## Program IDs

### v1 (Flash Perpetuals)

| Program | Mainnet | Devnet |
|---------|---------|--------|
| Flash Perpetuals | `FLASH6Lo6h3iasJKWDs2F8TkW2UKf3s15C8PMGuVfgBn` | `FTPP4jEWW1n8s2FEccwVfS9KCPjpndaswg7Nkkuz4ER4` |

### v2 (MagicBlock / basket model)

| Component | Pubkey |
|-----------|--------|
| v2 program (mainnet) | `FTv2RxXarPfNta45HTTMVaGvjzsGg27FXJ3hEKWBhrzV` |
| v2 program (devnet) | `FMTgsEDaPPfJi1PKD67McLTC5n833T4irbBP53LLxtvj` |
| Session keys program | `KeyspM2ssCJbqUhQ4k7sveSiY4WjnYsrXkC8oDbwde5` |

---

## Protocol Accounts (v1 mainnet)

| Role | Address |
|------|---------|
| **$FAF token mint** | `FAFxVxnkzZHMCodkWyoccgUNgVScqMw2mhhQBYDFjFAF` |
| FAF token vault | `DBh5a25KUsmbz62sxStp4PRu8WdJmdGUmuCJWvxse5YL` |
| Transfer authority | `81xGAvJ27ZeRThU2JEfKAUeT4Fx6qCCd8WHZpujZbiiG` |
| Multisig | `3FqKnAQrvr6G6AqCAWKdqg9fVe6ceAk3A5Y1ibeQqV2V` |
| Protocol vault | `6N5wgTi4z29N1MCPiiDRPhxDkhHM83Q6WA2CVvnNKSme` |
| **Rebate vault** | `F7kanenf6CRq38KpC3FYDtTHJ1j3c1G3xJoDtL4Xnzbm` |
| Reward distribution transfer auth | `E2GZM2FQmX2uGBcBpLQB3s5UhPJvM2F8BgHEkBG45xBN` |
| Reward distribution vault | `6sXyDryKp6hqV6E1jc7gbzTeWxTFUW1A6s39vzp55hLL` |

---

## Token Mints — Quick Reference

| Symbol | Mint | Pool |
|--------|------|------|
| USDC | `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v` | All |
| SOL (wSOL) | `So11111111111111111111111111111111111111112` | Crypto.1 |
| BTC | `3NZ9JMVBmGAqocybic2c7LQCJScmgsAZ6vQqTDzcqmJh` | Crypto.1 |
| ETH | `7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs` | Crypto.1 |
| JitoSOL | `J1toso1uCk3RLmjorhTtrVwY9HJ7X8V9yYac6Y7kGCPn` | Crypto.1 |
| ZEC | `A7bdiYdS5GjqGFtxf17ppRHtDKPkkRqbKtR27dxvQXaS` | Crypto.1 |
| BNB | `BNBXenUbd8ixdDBJWs56yBFEapFvY9LHp8J1mwY3de5` | Crypto.1 |
| XAU | `XAUfcdPHmEBnj78YnZ5YxqdwBmgbwoY5VfrRwETnKuQ` | Virtual.1 |
| XAG | `XAGLictSZUYkCHgBWoPitFCDJECNZx1DVTzV74iM9dP` | Virtual.1 |
| EUR | `EURPnveVbdoJkGs7qYqsEWBcCH4ZHChKEBbDGaQx4rUK` | Virtual.1 |
| GBP | `GBPvXsT3uQVBmipvhhU5NW1JfhMJ2maYqLAbPzUq5NnY` | Virtual.1 |
| CRUDEOIL | `o1Lw5djE8o6wMbPXU7U8Us8a6DJhWJc9WrWWUc1LHAo` | Virtual.1 |
| XAUt | `AymATz4TCL9sWNEEV9Kvyz45CHVhDZ6kUgjTJPzLpU9P` | Virtual.1 |
| USDJPY | `JPYPFUBYnE9yBM1PD9A9MAVuw4Rnjh5VZE8DB6vmU84` | Virtual.1 |
| USDCNH | `CNHShWxrWXp6V5M2mjLXuupZc3bmW9VezTfcVt1Zhcjr` | Virtual.1 |
| NATGAS | `NGD4kUBd9m12xdiFw123TKfvqmjCQeAXKQ6WP1fzgWR` | Virtual.1 |
| JUP | `JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN` | Governance.1 |
| PYTH | `HZ1JovNiVvGrGNiiYvEozEVgZ58xaU3RKwX8eACQBCt3` | Governance.1 |
| JTO | `jtojtomepa8beP8AuQc6eXt5FriJwfFMwQx2v2f9mCL` | Governance.1 |
| RAY | `4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R` | Governance.1 |
| KMNO | `KMNo3nJsBXfcpJTVhZcXLW7RmTwTt4GVFE7suUBo9sS` | Governance.1 |
| MET | `METvsvVRapdj9cFLzq4Tr43xK4tAjQfwX76z3n6mWQL` | Governance.1 |
| HYPE | `98sMhvDwXj1RQi5c5Mndm3vPe9cBqPrbLaufMXFNMh5g` | Governance.1 |
| BONK | `DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263` | Community.1 |
| PENGU | `2zMMhcVQEXDtdE6vsFS7S7D5oUodfJHE8vd1gnBouauv` | Community.1 |
| PUMP | `pumpCmXqMfrsAkQ5r49WcJnRayYRqmXz6ae8H7H9Dfn` | Community.1 |
| WIF | `EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm` | Community.2 |
| FARTCOIN | `9BB6NFEcjBCtnNLFko2FqVQBq8HHM13kCyYcdQbgpump` | Trump.1 |
| ORE | `oreoU2P8bN6jkk3jbaiVxYnG1dCXcYxwhwyK9jSybcp` | Ore.1 |
| SPY | `XsoCS1TfEyfFhfvj8EtZ528L3CaKBDBRqRapnBbDF2W` | Equity.1 |
| NVDA | `Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh` | Equity.1 |
| TSLA | `XsDoVfqeBukxuZHWhdvWHBhgEHjGNst4MLodqsJHzoB` | Equity.1 |
| AAPL | `XsbEhLAtcf6HdfpFZ5xEMdqW8nfAvcsP5bdudRLJzJp` | Equity.1 |
| AMD | `XsXcJ6GZ9kVnjqGsjBnktRcuwMBmvKWh8S93RefZ1rF` | Equity.1 |
| AMZN | `Xs3eBt7uRfJX8QUs4suhyU8p2M6DoUDrJyWBa8LLZsg` | Equity.1 |

---

## Pools

| Pool | Pool address | Assets |
|------|--------------|--------|
| Crypto.1 | `HfF7GCcEc76xubFCHLLXRdYcgRzwjEPdfKWqzRS8Ncog` | USDC, SOL, BTC, ETH, JitoSOL, ZEC, BNB |
| Virtual.1 | `KwhpybQPe9xuZFmAfcjLHj3ukownWex1ratyascAC1X` | USDC, XAU, XAG, EUR, GBP, CRUDEOIL, XAUt, USDJPY, USDCNH, NATGAS |
| Governance.1 | `D6bfytnxoZBSzJM7fcixg5sgWJ2hj8SbwkPvb2r8XpbH` | USDC, JUP, PYTH, JTO, RAY, KMNO, MET, HYPE |
| Community.1 | `6HukhSeVVLQekKaGJYkwztBacjhKLKywVPrmcvccaYMz` | USDC, BONK, PENGU, PUMP |
| Community.2 | `DP1FnZjWzDjSMQA64BcMzUdpDpyAQ6723d5fpX4yTk5G` | USDC, WIF |
| Trump.1 | `Crk3yzGpPCt9thXmV9wCkBM9nBq8EHhBct71ArkKY9wA` | USDC, FARTCOIN |
| Ore.1 | `B2FWYRHJpDe8T9CeWz7JR2MLqfvxKxa6oRwJLZF62FW9` | USDC, ORE |
| Remora.1 | `AKqWYgwiM198BsvuSqWQs1x5FSVRJfo8MNABEQjzsDJk` | USDC (LP only) |
| Equity.1 | `Fa64Ua4bzN295egkQEqtyrWNeQMiFZ5Uxfq2DcQ4Sb3h` | USDC, SPY, NVDA, TSLA, AAPL, AMD, AMZN |

---

## LP Token Mints

| Pool | FLP (compounding) mint | sFLP (staked) mint |
|------|------------------------|-------------------|
| Crypto.1 | `NUZ3FDWTtN5SP72BsefbsqpnbAY5oe21LE8bCSkqsEK` | `9Fzv4s5t2bNwwJoeeywMwypop3JegsuDb1eDbMnPr4TX` |
| Virtual.1 | `AbVzeRUss8QJYzv2WDizDJ2RtsD1jkVyRjNdAzX94JhG` | `CrdMPbjooMmz6RoVgUnczWoeZka2QF14pikcCTpzRMxz` |
| Governance.1 | `4PZTRNrHnxWBqLRvX5nuE6m1cNR8RqB4kWvVYjDkMd2H` | `6afu2XRPMg8JAhzBsJ9DXsQRCFhkzbC4UaFMZepm6AHb` |
| Community.1 | `EngqvevoQ8yaNdtxY7sSh5J7NF74k3cDKi9v9pHi5H3B` | `GnxdTsSQNQ3FF72nTyWo4SUt59Tt1MqDkRRfoPtKjMvJ` |
| Community.2 | `Ab6K8anKSwAz8VXJPVvAVjPQMJNoVhwzfF7FtAB5PNW9` | `EsdayVbDQYQdy54TQh5iASMTkCzmhxsx6MpCvyrtYaUZ` |
| Trump.1 | `2aAQefifU14gxfc2FQHruFrp2UViLF4TYwzvbfyKFiFa` | `GZbxLBmvyQSzay1jozgykotcXFpLu2yKkW6u7huhis8X` |
| Ore.1 | `EViAVW2WXmbQhGwH4rjAvxAVAtXn1W8g2izbHUQ9s2AW` | `E8beq7tRhxegESSGsWSwChRHqfYRKBsBdcydVGvh1KjB` |
| Remora.1 | `9ihKZHm484XTwroZZYac2qMzpo1mGhWXHcaKGACB71U7` | `BL8EM1janCM1uwCh1qa9Bp4JVJPRLnf5ybP86GQEdNBn` |
| Equity.1 | `HokRUTnsr3FgLj9sq2iw3F6XkPoHn62wytcdNuPZowa7` | `DU5PE3t7FJQEKxzceddj1Y8CB3s9nDJWsM1SWTD9o8iS` |

---

## Per-Pool Custody and Markets

### Crypto.1

**Custodies**

| Token | Custody | Mint | Vault |
|-------|---------|------|-------|
| USDC | `5N2St2e1BdgWsJiXxfetwWKkHS1BYochAp1ruPFJUfgY` | `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v` | `BC5xAUpEbfeSWi5fJdvhFQhM3eMbTok2c7SY62daB3da` |
| SOL | `BjzZ33nMnbXZ7rw3Uy9Uu1W7BDCzzugqkiZoamJHRKF7` | `So11111111111111111111111111111111111111112` | `Hhed3wTHoVoPpnuBntGf236UfowMMAXfxqTLkMyJJENe` |
| BTC | `Ghi8YvZeDEzPAGvve7we3Rthquk84CULra6ERkGQF1Rv` | `3NZ9JMVBmGAqocybic2c7LQCJScmgsAZ6vQqTDzcqmJh` | `55UmrYacpb8v7gbKswDofmWjLS8TSP3VB8NKjNfxu11d` |
| ETH | `4oX9yQW5oW4MEjphzMuUV9gn5VQvjCL1LwkBqrSLscQ9` | `7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs` | `FuFoCkfnrDjNmwPr54JEAYTUshXA4gQojevfvv3KXdx7` |
| JitoSOL | `BA4Au3RCBQyZf3f55RQBsxbaHpE32qLnoGoYJYwkCQPg` | `J1toso1uCk3RLmjorhTtrVwY9HJ7X8V9yYac6Y7kGCPn` | `3ajoGAKxyAiZ6vsPjZky1tLVsa6BAyfYwqpngJB5HmDo` |
| ZEC | `91yLwvTsWLyQ59hPKvXgKRLiTEWh9ZZnFqWPNbWGYxcf` | `A7bdiYdS5GjqGFtxf17ppRHtDKPkkRqbKtR27dxvQXaS` | `DJKymQdRJ1x2utq99Yo54FZPey41aiTztHeZMrnejaWJ` |
| BNB | `6bthDsp8pcGBGKVKCKZjV5JfuSUNRo62RG4hQHj1u4CK` | `BNBXenUbd8ixdDBJWs56yBFEapFvY9LHp8J1mwY3de5` | `8t9wKz9D4tWTBTdhfA4dtrFbAn9cP5tRQnPzRn5iFEGY` |

**Markets**

| ID | Side | Asset | Market account |
|----|------|-------|----------------|
| 0 | Long | SOL | `3vHoXbUvGhEHFsLUmxyC6VWsbYDreb1zMn9TAp5ijN5K` |
| 1 | Short | SOL | `9tvuK63WUV2mgWt7AvWUm7kRUpFKsRX1jewyJ21VTWsM` |
| 2 | Long | BTC | `GGV4VHTAEyWGyGubXTiQZiPajCEtGv2Ed2G2BHmY3zNZ` |
| 3 | Short | BTC | `AAHFmCVd4JXXrLFmGBataeCJ6CwrYs4cYMiebXmBFvPE` |
| 4 | Long | ETH | `8r5MBC3oULSWdm69yn2q3gBLp6h1AL4Wo11LBzcCZGWJ` |
| 5 | Short | ETH | `GxkxRPheec7f9ZbamzeWdiHiMbrgyoUV7MFPxXW1387q` |
| 6 | Long | SOL/JitoSOL | `EHUaxjoTqTJTWRwQQNy1Wq4sDGdua5r6YGvFzPcuA1eV` |
| 7 | Long | ZEC | `D9J8knbai5xeHhUawGQeEPf6p9SUpAhZEGZRGAz92NGx` |
| 8 | Short | ZEC | `CcYJjz2WyyT7uBdSAsNkU9ADhXNqLzfWLBc7DZsbwjf4` |
| 9 | Long | BNB | `9wSuoUP3jht5R8vk7zFys4fCAkA6mWDThuiCb2vg972T` |
| 10 | Short | BNB | `7UkGiRwUmmFhQBB7uLgHzJC4oTZZ5CDZqaYqNYo1LCPn` |

### Virtual.1

**Custodies**

| Token | Custody | Mint | Vault |
|-------|---------|------|-------|
| USDC | `9yANuRkTRxb9jjxnG1h3xcUz2kM8fJgDbdYJV4PfZ7dy` | `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v` | `7b2jY9CeCWCnyKBvaLSnsV7qwUhbJGsJTPdyCsspPY7Q` |
| XAU | `3j1xiP6GckKCzsTm6sni5iy6zrpZX5BWZGbKCq5buk4d` | `XAUfcdPHmEBnj78YnZ5YxqdwBmgbwoY5VfrRwETnKuQ` | `Ej1uR6uJvbBDhPnftbUy5GtdJiHrZKnKn9uWV728edxd` |
| XAG | `GMqeFJ8LG5BcrRtVgvfQuA7giBETcY76ikC8h5hPh59h` | `XAGLictSZUYkCHgBWoPitFCDJECNZx1DVTzV74iM9dP` | `74SPExqfArpVpCvhnoDRWxdsk72KkERD1o8yCkSXfUpm` |
| EUR | `7WWSRZSgFmp7UDfD1KHWYJ2CqXVbpCdQ5cQfgBxjpFeL` | `EURPnveVbdoJkGs7qYqsEWBcCH4ZHChKEBbDGaQx4rUK` | `4kYBdq8PVyt1KXhHk6Mcc3wDLJCjZ4maZZdsoorSEfn8` |
| GBP | `Ah1Kd146CtAexGvbVNWRMQ8aXJTJDf4AopNLQZKGfYck` | `GBPvXsT3uQVBmipvhhU5NW1JfhMJ2maYqLAbPzUq5NnY` | `2r28rhDGgUjhw6kJCg8oYifP6aVQ7jbgm7Ae2Jmnrigu` |
| CRUDEOIL | `5mggznCHoC98t2xXNYPVR8cqNhRhYdhV7qGWqMoY6YSJ` | `o1Lw5djE8o6wMbPXU7U8Us8a6DJhWJc9WrWWUc1LHAo` | `691sY53AoYXHnxEUnBLLiywNLNGHqeupC86RhSkQnHvK` |
| XAUt | `HymsKV4bGdSbf4AyaBqCrK1438jZu6ubCqcws516vRXx` | `AymATz4TCL9sWNEEV9Kvyz45CHVhDZ6kUgjTJPzLpU9P` | `551kLmp7X7V9GeuRr1Bcm8fh3LEMeC1mgmdcJeo9tWno` |
| USDJPY | `ERiMNq88WEByvDUKsPsvkJRnvsDrPPhbWedn59cDfvXY` | `JPYPFUBYnE9yBM1PD9A9MAVuw4Rnjh5VZE8DB6vmU84` | `6eQm6RZwxn4hVPLA6158amHGFhTZSvcBuyzZyTGBqqJR` |
| USDCNH | `2zB3Uv3SoFGe17UiGjPGrwBRA7edH3YRwtHWQES7KkqP` | `CNHShWxrWXp6V5M2mjLXuupZc3bmW9VezTfcVt1Zhcjr` | `7t2ttZHJEZx92QuzKKTZfTSCjpYkvTqppzHa7pYH86K5` |
| NATGAS | `F8Nb7MnUyPEN3LrRGnVXYS142eVscJq6dsX6Mqcw6wGH` | `NGD4kUBd9m12xdiFw123TKfvqmjCQeAXKQ6WP1fzgWR` | `14tjBe3d7R8VPsYf1vmAkggPrBfqXVkhuWqXEQHXGHXp` |

**Markets**

| ID | Side | Asset | Market account |
|----|------|-------|----------------|
| 1 | Short | XAU | `G2rj5artQzevbsQtCJ1rkDt3Pd5b6ZYAf8e9AjZPipui` |
| 3 | Short | XAG | `7JwSejqoicRSzks3mKwk9TPp5rUNhUttKx2yzgU8UGtc` |
| 4 | Long | EUR | `DXbQZYeT1LfyJvr86wnaMhwkPaFHazmHJkuyb1XzCmo3` |
| 5 | Short | EUR | `2CvUh7whei331D2djP4W2QwV7UUiMbpKgfJNSDojcjne` |
| 6 | Long | GBP | `8p5imag5r4JBZoxb7Wq8ysgu9LpkPix7n4i9z6TJZDt7` |
| 7 | Short | GBP | `6pKnzQwmrSCz6HK4C4qXUscysGpQj381ksmNwmVHSdJ4` |
| 10 | Long | CRUDEOIL | `5D2t4gqE8BjbvJaz5NUShUo3EVkqJD72P5YTzgV7n5nj` |
| 11 | Short | CRUDEOIL | `DE7Erm5pGgxBhyxuhtFePKfnsyMvrnE713G9Ks8bPbgr` |
| 12 | Long | XAU/XAUt | `AKD5nCQRH2NvBbCD9eGhhu7w1auX1cG8x9XAUNrwQMm1` |
| 13 | Long | XAG/XAUt | `FVWWPN9HyzYApxJdHhDxFeaLm279XcLaCLBUwhvDE2oS` |
| 14 | Long | USDJPY | `3ErjFstaRkw2zyTCso3ZtPVG58YVSorRZyD2H3J3ad4o` |
| 15 | Short | USDJPY | `FKAU386yuiXRniJcLuZBtiVWUrpS1gKZqYTNVTdKFysn` |
| 16 | Long | USDCNH | `amojU3JR9LrtjMvmLPsHfwH86GhGSjSSX3H3FzeAMQY` |
| 17 | Short | USDCNH | `Ha6AXRVteMUv9QX3xrhvSYzppEvN57M5oorUbxpLnqEs` |
| 18 | Long | NATGAS | `AwTN75kaLvhBpmtrfrQ6L7Hd47eMgoUZkBBP9daQ3ZpY` |
| 19 | Short | NATGAS | `BDZJnR5wLoofVRiD9pjLeSbqtKcbrz4XvA2DFVxJM6X` |

### Governance.1

**Custodies**

| Token | Custody | Mint | Vault |
|-------|---------|------|-------|
| USDC | `6fiadNoZVTha5NdaktZgJ3PHm7bncZpiqGvFbCsrUv72` | `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v` | `CjRKKtT3DCsDh7gvQwkX1aCLpYhhDUKaNrJhUzGtsHUC` |
| JUP | `GvxrQuz7tHxqiyfJNnGKh4GAPYycZ3cvqgmwifduiBCf` | `JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN` | `CjSYeE668mfLdY7hi1B1ocLMzAVAFFtEhjKrGo8hgvuy` |
| PYTH | `A8SKWb3pwbFUtxLQhnpUTfy7CkxBpWGvTLYyJyWHCMWv` | `HZ1JovNiVvGrGNiiYvEozEVgZ58xaU3RKwX8eACQBCt3` | `5rdgpCu7xFDhyksEAyUxsyuH9q1KQReKg1FwzmGA7mFq` |
| JTO | `43f5Y7ysVysbkwqnRSjggCPPj4gvuaVnmgz9MkPUk88L` | `jtojtomepa8beP8AuQc6eXt5FriJwfFMwQx2v2f9mCL` | `FahFdXRRn1iodaCs9MZyNjSb62TTpaQCD98Xcsdowdgf` |
| RAY | `AuzpQGWBNTYKXj4pe5WPoT95dc2T7ouMWpjcriF9t4XS` | `4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R` | `C1SwCemkW7DzfZFEuzT1R3GbGtqQoy5PERoGDV8iiX4M` |
| KMNO | `5JtPiHFmkb1nv1Qvs3sryLgXmjs8p5iQexAseC2Ljjzg` | `KMNo3nJsBXfcpJTVhZcXLW7RmTwTt4GVFE7suUBo9sS` | `EofwtSbFk3fsVWYKdYp5nzkhK5At8yRM6YA2YxNE5iWV` |
| MET | `9GeU2eX2B8nLCJr7FKhXeR73fM2ULBwUXZqHov9iipxz` | `METvsvVRapdj9cFLzq4Tr43xK4tAjQfwX76z3n6mWQL` | `39bashc12CroTJ33RjZsRDNyq9mSiSiuYDwCZrxac3QP` |
| HYPE | `AC5Uash5GPiHmST2dbqszJezVf2QVHseAi79zch9ANYo` | `98sMhvDwXj1RQi5c5Mndm3vPe9cBqPrbLaufMXFNMh5g` | `BabUu46q8aiYwuHbJv3zua9sYodmTjLo6HQUdvBCxnPj` |

**Markets**

| ID | Side | Asset | Market account |
|----|------|-------|----------------|
| 0 | Long | JUP | `5QQstJ2LpeHESWqGTWBw5aid8h4cdVUjXU61R84Pj2jr` |
| 1 | Short | JUP | `Hi8kSmbtzucZpEYxvcq2H1QuyUCRuY3m7WGmTF2RhkVw` |
| 3 | Short | PYTH | `2By2fgwfZQetZ56414KBDMZwNBstg3GAJtEePQtf3Aty` |
| 4 | Long | JTO | `7gnDo7scDFYmEnXW2JrGRzCrynmbakoCMqaEo7d2fydG` |
| 5 | Short | JTO | `G7RdCWx4eNfLdagGp4H2tKwhTi9JihBozVLGMVduF1Xe` |
| 8 | Long | RAY | `aZCThBPnK1j8feCAKnVtS3QjULzNwPDy4a8V3FzbM9V` |
| 9 | Short | RAY | `6u6QrwkmAF4kzk41FkjpLv8AbYaTtkRtbmVZsPSf7wSd` |
| 11 | Short | KMNO | `Hfkgp91DXQivzd8XihGHh7ansPm1SFfosNZ5CN3yz1PW` |
| 15 | Short | MET | `H5SsjeU6TFQpZBD8FUPqGKTGqhPTBtDkuhSJuSAp3HM4` |
| 16 | Long | HYPE | `6aCHZF8itdQKaFiVuZYPhhQvAPkTCWVv5w5rV5ka3xQw` |
| 17 | Short | HYPE | `5YY8VCBCBWNzBPjMXtwhizPykZyieLnkXShEh44ttdK7` |
| 18 | Long | KMNO/JUP | `F946beDoqCwA1Ui9aYuaTpmL7xeRuGvJUxQPwLxsXy8u` |
| 19 | Long | MET/JUP | `3eUvU223svZChFxjVePeZn4KbSVXPPjNaue3D2PD3Ft3` |
| 20 | Long | PYTH/JUP | `F65F5ndZMvGxBkieMbiiDvZMB66LiDdL94c29W6XsbdT` |

### Community.1

**Custodies** — USDC `qFFbK8PHbNt4433AUTHHDsmDuQGTQhixc8t4sCzugG4`, BONK `7gfDTeMREaKcg3SMfrgVP7fjrstmrzzAeYCAcVaHTV9h`, PENGU `Gw81Uk5LarYkoCtwY95b1uT8tqTyzYQf3WM3yvgi9N43`, PUMP `GJGqjUBB6QDiHJ5wMfhRR9CCcDRatLdwxsVih3J5uYPx`.

**Markets**

| ID | Side | Asset | Market account |
|----|------|-------|----------------|
| 0 | Long | BONK | `DvvnSEZueicT9UN9WMvfYP3B4NQDgiNjjtbKLenLakxv` |
| 1 | Short | BONK | `3EYDn8VkY19QBStG4QtvLAdPScReLS7kuchhterF7ADP` |
| 2 | Long | PENGU | `FPYjBQg9PL1qjCEqSK6RDs4T9Lhip1uJytkpB7zzG35N` |
| 3 | Short | PENGU | `A39w24T4wWqx9ZRk8dPKQjQL9xgwBhPGc1dBmFfBh4mY` |
| 4 | Long | PUMP | `F8vVZZkWVgU7DvzaYEr539TsstaatWZMtAx6rwNNPL7R` |
| 5 | Short | PUMP | `HZdu8XS4qxSGn96o6pj3o4CWq2FMHe7z26NPofx63xoS` |

### Community.2

**Custodies** — USDC `EtLnmKsmbTPH1mUhZSNU5ErEoFrSgYoxoKX8BSzEZmnn`, WIF `AMAea38ijDJuoq14mwxzQkGEyZEnjw69eqrMQ9uHPdyP`.

**Markets** — WIF long `DRMbqfx6No2MzRLtyo4RUaKExe4daiVAXKsX3F3RAK3u`, WIF short `9X4S2ZeFdpoTe5LkEUZ6hPqkTo6k4LyYpBZJiwBVRj6`.

### Trump.1

**Custodies** — USDC `B1b3WnCbwrQC8yk6o5rVLGGJFD7BdQBLyaWsRw4Lqgp2`, FARTCOIN `EHzgXgb2azBXG9bgPT2GEPfe6FtyQwiJtPxMUwny4WFe`.

**Markets** — FARTCOIN long `9PYLfK5KFQVKptGjZdUGWW3hs24g3TMcYAS3B73k3BDi`, FARTCOIN short `Cgf9B7zfxFxtamBMgDsg879fHaXGcoxX5a9wpcSbTUnF`.

### Ore.1 and Remora.1

Pool and LP mint addresses are listed above. **Per-token custody and market account tables are not published** in the Flash Trade On-Chain Address Directory section (DOCS.md 11540–11719) for these pools — resolve via on-chain `PoolConfig` or the REST `/raw/markets` endpoint.

### Equity.1

**Custodies**

| Token | Custody | Mint | Vault |
|-------|---------|------|-------|
| USDC | `CGRZ1bHoTnUawWTUtQurYDbkN3nuQBkCSA87TkPS3nhs` | `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v` | `EboczfFZJ37xMW4sutca7KE6hAmyZEWS77aNjGDCazfW` |
| SPY | `CJry9KQtjcLdYAtb8eXv7qQddo6fA5mVhJXrsHnYULe5` | `XsoCS1TfEyfFhfvj8EtZ528L3CaKBDBRqRapnBbDF2W` | `9jtc2Dm33nKWdDzSLg9mNpGUrAeb7HThbuo2PuSWBmLm` |
| NVDA | `HbwAAHzRwNqrZMD9WzMJBYGnKqUrDLcodD9rvaEkPYXK` | `Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh` | `A3eaQoNWX8Dc21mk88jhbrdTPo7HnimbPdrYTfAY2yUg` |
| TSLA | `RQNURQjDbq2Yah2udtFTNT7TjR15vsPV3oJNnwYher8` | `XsDoVfqeBukxuZHWhdvWHBhgEHjGNst4MLodqsJHzoB` | `J2krLWi7orRL5YLcfubisfMR721Qthtfg8JQUubp2UEh` |
| AAPL | `CK6ByFWy3fMbymx55SGhWi4yEv4HebdtdbLMwfPTZDwK` | `XsbEhLAtcf6HdfpFZ5xEMdqW8nfAvcsP5bdudRLJzJp` | `HNwHJNjuD8sJkdDLcdbefY7LiJ86r6y9QRRj64tC37ce` |
| AMD | `GDudQbq15yQuhvZ2N63qiYdQBiMipooeArcUgcwizd5b` | `XsXcJ6GZ9kVnjqGsjBnktRcuwMBmvKWh8S93RefZ1rF` | `67vBZURNErEe5kLamw3mcHyxhGDohowMYAco6jQFaqoX` |
| AMZN | `A2C8A9QMEQ1XAWjLSe7zUNRXSjDqQA4cpYzLYGvDZS1u` | `Xs3eBt7uRfJX8QUs4suhyU8p2M6DoUDrJyWBa8LLZsg` | `9ZQJFFNrasEA5v48dbRSREjVbxY3okr8XUsqvtRWfd5G` |

**Markets**

| ID | Side | Asset | Market account |
|----|------|-------|----------------|
| 0 | Long | SPY | `7mw3uup1g87PM4R2mNF2ywHiRozUmKiXcgGGtcDWEiQs` |
| 1 | Short | SPY | `29JFtecuZsBMZMUp68oR4QDCBFtR8CCxjcPn6eU7ctWw` |
| 2 | Long | NVDA/SPY | `C38krTLmjjMGKm2eVJryV1it5nZtrCD2LckcUage4Jvq` |
| 3 | Short | NVDA | `FEZHLm1Q26SUtd7YEp5MEYHYDXVgrp4jsB8P7nLkzcDe` |
| 4 | Long | TSLA/SPY | `AMjy1f7UBCAzoFz6xyMYy9DMd32DANUPVDASHGbHaypN` |
| 5 | Short | TSLA | `52STtBFtnK8X2wjwQRvBi8o7PRFdySbCjZ5pk6mvU3Ry` |
| 6 | Long | AAPL/SPY | `7MqRSkmU8AAFWqREdGgSe9oFMgorfzF8egPNZMMzG5qu` |
| 7 | Short | AAPL | `FgVU26PUBooj992K1TAbAMyrB57kGtg8C3fhRr6sfY9T` |
| 8 | Long | AMD/SPY | `AAkU1SACmy2PjYGAW6FKaUNPwHtMmvVdMZ63yvx8Y2YN` |
| 9 | Short | AMD | `EtTWc2nFukiru2Bh8mv1VrRoHLSbh1aSQWVpa5qsYDnr` |
| 10 | Long | AMZN/SPY | `4nNwBzkAzVPYygGV2zXuwkoQbknVzjobhNAkQzXhTqiH` |
| 11 | Short | AMZN | `9BWp9Ez9UFXEfxrmhopb29F969azopmNmv9fGKDzXkLd` |

---

## Verify on Solscan

1. Open `https://solscan.io/account/<ADDRESS>`
2. **Program IDs** — type "Program"; check verified IDL
3. **Pool addresses** — owned by `FLASH6Lo6h3iasJKWDs2F8TkW2UKf3s15C8PMGuVfgBn`
4. **Custody / market accounts** — owner is Flash Perpetuals program
5. **Token vaults** — check balance and owner
6. **Token mints** — supply, holders, metadata

---

## Related

- [PartnerReferral.md](PartnerReferral.md) — `rebate_vault` settlement
- [ProtocolReference.md](ProtocolReference.md) — pool compositions and FLP economics
- [SdkReference.md](SdkReference.md) — `POOL_CONFIGS` and `PoolConfig.fromIdsByName()`
