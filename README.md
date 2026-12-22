# Campus Connect • Vercel
Extract this entire ZIP. Deploy this directory, with package.json, vercel.json, public, api and lib side by side. Do not deploy the public directory alone.

## Short route
Install Node.js 22 or 24. In a terminal in this folder run:
    npx vercel@latest --prod
Sign in to your own Vercel account. Link a new project and select this folder. Use Other as the framework, leave the build command empty, keep the normal npm install, and use public for static output. Vercel separately publishes api/campus.js as a Node function. Alternatively import these files from a private Git repository into Vercel. No environment variables are required for sample mode.

Open the production URL in an incognito window, without the owner's account. Check Deployment Protection if a Vercel login appears. Use the production homepage URL for submission, never a dashboard, localhost, or API link. The walkthrough and research are in the top bar. No real orders, payments, campus verification or cross-device chat occur here.

## Judge walkthrough
- Order Together → Pizza Junction → Join & pay (demo) → Open chat room → Plan details → Confirm pickup. Reset demo in the footer.
- Dine Together → Join table → check in. Browse restaurants → add a dish → compare the two fees.
- Try MCP → Food delivery → Pizza → Search via MCP → restaurant → choose a dish. Review cart and compare solo versus pooled costs.
- Try MCP → Dineout → Cafe → Search via MCP → restaurant → choose a slot → preview a group.
- The four tool names are shown when the calls finish. Sample mode uses an actual MCP SDK client and an in-process demo server with fixed data, not Swiggy's servers. Other prototype screens use local state. The video demonstrates the original pooling and dining journeys. It does not show an authenticated MCP session.

## Optional Swiggy MCP connection
Use only if Swiggy has approved the exact production callback and provided a compatible public OAuth client ID. See https://mcp.swiggy.com/builders/access/ and https://mcp.swiggy.com/builders/docs/start/authenticate/ . Comply with any additional network or IP requirements. The callback is https://YOUR-PRODUCTION-HOST/api/campus . This implementation uses OAuth PKCE without a client secret.
Set these server-side Vercel production environment variables, then redeploy:
- APP_ORIGIN = https://YOUR-PRODUCTION-HOST (no path or trailing slash)
- SWIGGY_CLIENT_ID = approved client ID
- SESSION_SECRET = a random server secret. Generate with node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
Never upload a personal Swiggy token, OTP, password or .env file. Each visitor signs in on Swiggy and grants location permission for live search. Sessions use encrypted HTTP-only cookies for up to 30 minutes. Disconnect removes the browser session. No saved address, payment or booking API is called. On the approved domain, open Try MCP → Connect Swiggy → choose live mode and search. The trace must say Swiggy MCP before you describe a call as live. Test sign-in and serviceability yourself before the submission. Sample mode never silently substitutes itself for a failed live response.

## Validation
Use npm ci, npm test and node check.cjs. Use npx vercel dev for a local preview of the production structure. Static tools or opening index.html cannot run the server-side MCP endpoint.
