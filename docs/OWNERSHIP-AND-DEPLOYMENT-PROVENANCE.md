# Ownership, Source-Control and Hosting Provenance Record

**Record date:** 2026-12-22 (UTC)  
**Purpose:** Preserve a factual, reviewable record of the source repository and the observed Cloudflare/Vercel hosting state during the planned migration away from Vercel.  
**Important:** This is a project-maintained evidence index, not a government certificate, legal opinion, independent timestamp, or guarantee of ownership. Preserve the underlying provider records and original Git history.

## 1. Source repositories observed

### Siva Multi Services
- GitHub repository: https://github.com/Rakesh8888/Siva-Multi-Services-
- Repository ID: `1405165233`
- Owner: `Rakesh8888`
- Visibility observed on 2026-12-22: **Public**
- Default branch: `main`
- Latest Cloudflare Pages production deployment observed: commit `9df2896d3d17700b2553fea7a56e0e0ec1336396`
- Commit URL: https://github.com/Rakesh8888/Siva-Multi-Services-/commit/9df2896d3d17700b2553fea7a56e0e0ec1336396
- Commit message: `Allow customer login with exact name or customer code`
- GitHub commit timestamp returned by GitHub: `2026-11-21T07:21:25Z`
- The GitHub repository's commit graph, branches, pull requests and Actions records should be preserved; do not delete or rewrite the repository history.

### Shiva ERP Billing
- GitHub repository: https://github.com/Rakesh8888/Business-code
- Repository observed as Private on 2026-12-22.
- Test branch previously verified: `cloudflare-migration-test`
- Verified test branch HEAD: `882ea15e740097b11daa33a56c1a01680464a180`
- Production `main` was previously verified unchanged at `9046d13b7fde1ab3703b74b79b093901ec0a72e1`.
- The test Worker is `siva-billing-erp-test`; this does not mean all ERP functionality is complete or production-ready.

## 2. Cloudflare hosting evidence observed

Cloudflare account created on `2026-10-06T07:08:44.794486Z`.

### Siva Multi Services — Cloudflare Pages
- Pages project: `siva-multi-services`
- Pages project ID: `3c2d5dd4-f39b-456c-9ffd-760d6eecf83c`
- Connected GitHub source: `Rakesh8888/Siva-Multi-Services-`
- Production branch: `main`
- Pages project creation timestamp returned by Cloudflare: `2026-11-05T13:05:36.81826Z`
- Production deployment ID: `6785a432-8cd0-431c-a043-aa7b38ebdbf6`
- Production deployment URL: https://6785a432.siva-multi-services.pages.dev
- Production deployment timestamp: `2026-11-21T07:21:27.3648Z`
- Production deployment source commit: `9df2896d3d17700b2553fea7a56e0e0ec1336396`
- Production deployment status observed: `success`
- A later preview deployment was observed for branch `universal-auto-repair`, commit `90ac64612437f29fd70fc387e24b3026b5b1a42b`, deployment ID `5f3034b8-1c59-4991-b82d-4a9eb83ff2f5`, URL https://5f3034b8.siva-multi-services.pages.dev, with successful build/deploy stages on `2026-12-21`. This is a **preview**, not the production deployment.

### Siva Multi Services — Cloudflare Worker
- Worker name: `siva-multi-services`
- Worker creation timestamp: `2026-11-14T08:33:56.858789Z`
- Observed deployment ID: `7a605b6c-29b4-43fe-b0a6-c12703a0e6c6`
- Observed deployment timestamp: `2026-11-21T07:21:56.564544Z`
- Worker hostname: https://siva-multi-services.sivaramtotti.workers.dev
- Observed D1 binding name: `DB`, database name: `siva-business-db`
- Observed Vectorize binding name: `SIVA_KNOWLEDGE`, index: `siva-ai-knowledge`

### Shiva ERP Billing — Cloudflare Workers
- Existing Worker names observed: `siva-billing-erp` and `siva-billing-erp-test`.
- The test Worker is deployed at https://siva-billing-erp-test.sivaramtotti.workers.dev.
- The test Worker deployment was observed on `2026-12-22`; it is a test environment and must not be represented as the production ERP deployment.

## 3. Vercel inventory observed on 2026-12-22

Vercel team: `rakesh8888` (Hobby).

The following six Vercel projects were returned by the Vercel API:

| Vercel project | Project ID | Observed note |
|---|---|---|
| `siva-billing-erp` | `prj_e08gqnK8vCgQB4L8mvBQ6KZ8GiPg` | Linked Git project was identified as `Rakesh8888/Business-code`; latest deployment was in ERROR state. |
| `siva_global_travels` | `prj_nabP8rmYun3fBsAPCyjIK1sng30M` | Includes the Vercel alias `siva-multi-services.vercel.app`; do not assume the project name is the current business name. |
| `siva_global_travels-47i8` | `prj_W7CuKa6aHm9mZuwum2ACUWyTqAHF` | Recent deployment metadata references `Rakesh8888/Siva-Multi-Services-`. |
| `siva_global_travels-2tc8` | `prj_E9JBwDq983tsap1oPaAG14ZWZBxV` | Recent deployment metadata references `Rakesh8888/Siva-Multi-Services-`. |
| `siva-global-travels` | `prj_HKqFxMqybuLcANxlAT0dhlBnbmfQ` | One historical production deployment observed; Git source was not confirmed in the returned project details. |
| `siva-global-travels-3d` | `prj_ODeRpbjS8HE7Yn9MnUVj2pgMnl4r` | Recent deployment metadata references `Rakesh8888/Siva-Multi-Services-`. |

The Vercel project names are historical platform identifiers, not proof that the business currently operates under the name “Siva Global Travels”. The business identity stated by the owner for the current website is **Siva Multi Services**.

## 4. Evidence preservation and migration controls

1. Keep both GitHub repositories and their existing commit histories. Do not delete, squash, force-push, or rewrite historical commits as part of the hosting migration.
2. Before removing Vercel projects, export or capture the available Vercel project settings, deployment IDs, deployment timestamps, Git commit SHAs, domains/aliases, and relevant build/deployment logs. Retain the original provider-side records wherever possible.
3. Keep Cloudflare Pages and Workers deployment IDs, timestamps, deployment status, source commit SHAs, and build logs. Capture a new record after every production release.
4. Create signed Git tags/releases for future official milestones using a key controlled by the repository owner. Keep the signing key private and backed up securely.
5. Produce a full Git mirror/bundle and SHA-256 checksum manifest for each repository; store at least two independent read-only copies.
6. For stronger independent timing evidence, submit the final manifest hash to a reputable RFC 3161 timestamp authority or another independently verifiable timestamping service, and preserve its receipt.
7. Keep domain registration/renewal invoices, business registration records, original design/source files, correspondence, payment receipts, and account ownership records. These can help corroborate authorship and control.
8. Do not place passwords, API tokens, private keys, customer personal data, or production secrets in this repository or this evidence document.
9. Do not delete Vercel projects until the Cloudflare production deployment, domains, environment variables, database bindings/data, authentication, payments, email, and critical user journeys have been verified on Cloudflare and the Vercel evidence has been preserved.

## 5. Legal and evidentiary limitation

Git commit hashes, GitHub timestamps, Cloudflare deployment records and Vercel deployment records can help establish a technical timeline and corroborate control of source code and deployments. By themselves they do **not** conclusively prove legal authorship, copyright ownership, or priority against every third-party claim. Legal strength depends on the complete evidence chain, account control, identity, contracts, original materials, independent timestamps, and applicable law. Obtain an Indian intellectual-property lawyer's advice before relying on this record in a dispute.

## 6. Record integrity

This document is committed to the GitHub repository as a dated project record. Its own Git commit SHA and the full repository history should be retained alongside the external provider records. Any later correction should be made by a new commit with an explanatory message; do not silently rewrite this record.
