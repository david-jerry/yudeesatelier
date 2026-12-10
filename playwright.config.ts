import { defineConfig, devices } from "@playwright/test"

/**
 * Storefront end-to-end tests. Runs the app on :3100 (never :3000, which a local
 * tunnel may expose) against the local Postgres + Redis from .env.local.
 */
const PORT = 3100
const BASE_URL = `http://localhost:${PORT}`

export default defineConfig({
	testDir: "tests/e2e",
	timeout: 60_000,
	expect: { timeout: 15_000 },
	fullyParallel: false,
	retries: 0,
	reporter: [["list"]],
	use: {
		baseURL: BASE_URL,
		trace: "retain-on-failure",
	},
	projects: [
		{ name: "desktop", use: { ...devices["Desktop Chrome"] } },
		{ name: "mobile", use: { ...devices["Pixel 7"] } },
	],
	webServer: {
		command: process.env.E2E_PROD ? `pnpm build && pnpm start -p ${PORT}` : `pnpm dev -p ${PORT}`,
		url: BASE_URL,
		reuseExistingServer: true,
		timeout: 240_000,
		env: {
			DOMAIN: BASE_URL,
			BETTER_AUTH_URL: BASE_URL,
			NEXT_PUBLIC_BETTER_AUTH_BASE_URL: BASE_URL,
			TRUSTED_ORIGINS: BASE_URL,
		},
	},
})
