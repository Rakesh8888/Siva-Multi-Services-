# SIVA Multi Services

Mobile-friendly single-page website for SIVA Multi Services.

## Website sections
- Home page and service navigation
- Travel and tour enquiries
- Visa-assistance information
- Flight search and enquiry interface
- Overseas and cruise-career assistance information
- Contact and WhatsApp enquiry links
- AI assistance interface
- English and Telugu content support
- Light and dark appearance options

## Project files
- `index.html`: website interface and client-side behaviour
- `worker.js`: server-side API routes and integrations
- `package.json`: Cloudflare Worker project configuration

## Flight search
The website uses a server-side Cloudflare Worker endpoint for flight-search requests. Live results depend on a valid Duffel live access token being configured as the Worker secret `DUFFEL_ACCESS_TOKEN`. Keep API tokens on the server. Never put private API keys in `index.html`, public repositories, or browser code.

Worker health endpoint:
`/api/health`

Flight search endpoint:
`/api/flights/search`

A search response or enquiry is not a confirmed ticket. Confirm availability, fare rules, passenger details and payment through the authorised booking provider.

## Contact
The existing business phone and WhatsApp contact number shown on the website should be kept in sync with the business owner's approved details.

## Deployment and maintenance
- The website is deployed through the connected Vercel project.
- The API runs through the configured Cloudflare Worker.
- After changing `index.html`, verify the Vercel production deployment.
- After changing `worker.js`, deploy the Worker separately and verify its health endpoint.
- Do not publish passwords, OTPs, payment PINs, or API secrets.

## Customer information
Collect only information needed to respond to an enquiry. Do not ask customers to send passwords, OTPs, bank PINs or other confidential credentials through forms or WhatsApp.


## Universal GitHub Auto-Repair

The website includes an admin-only status dashboard at `/auto-repair.html`. Its status API runs server-side in the Cloudflare Worker; GitHub App credentials are never sent to browser JavaScript.

### Dashboard setup guide
Follow `docs/UNIVERSAL-AUTO-REPAIR-SETUP.md` to create and install the read-only GitHub App and configure the encrypted Cloudflare Worker secrets.

### Required Cloudflare Worker secrets

Configure these secrets before using the dashboard:

- `AUTO_REPAIR_DASHBOARD_TOKEN`: a strong, unique random admin token.
- `GITHUB_APP_ID`: the GitHub App ID.
- `GITHUB_APP_PRIVATE_KEY`: the GitHub App private key in PEM format.
- `GITHUB_APP_INSTALLATION_ID`: installation ID for the account installation.

Install the GitHub App on the repositories to monitor. Grant repository Metadata (read) and Actions (read) permissions. The App must be installed on each repository to display it. Never put these values in `index.html`, `auto-repair.html`, source control, or a chat message.

The dashboard currently reads repository and workflow status. It does not deploy or modify production code. The repository workflows run only on the `universal-auto-repair` test branch. AI repair is attempted after a clean retry and accepted only after the repository validation passes. Sensitive source paths, workflows, dependency manifests and deployment configuration are protected.

### Current scope and limitations

- Master ERP source: schema validation.
- SIVA Multi Services: Worker and website JavaScript syntax validation.
- SIVA Billing ERP: existing security, route, billing, type and Cloudflare build checks.
- Android APK source archive: Gradle debug build; source-only Kotlin/Java repair is restricted.
- Infrastructure failures, missing secrets, provider outages and quota failures require administrator action.
- GitHub Actions minutes and runner capacity are limited; local Ollama avoids paid model API calls but still consumes runner time.
