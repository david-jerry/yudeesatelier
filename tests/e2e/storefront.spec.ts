import { expect, test, type Page } from "@playwright/test"

const firstProductHref = async (page: Page) => {
	await page.goto("/shop")
	const card = page.locator("article a[href^='/shop/']").first()
	await expect(card).toBeVisible()
	return card.getAttribute("href")
}

test.describe("storefront", () => {
	test("home renders the hero, the 3D canvas and the header", async ({ page }) => {
		await page.goto("/")
		await expect(page.getByRole("heading", { level: 1 })).toContainText(/cut to order/i)
		await expect(page.locator("canvas")).toBeVisible()
		await expect(page.getByRole("link", { name: /yudee's atelier, home/i })).toBeVisible()
		await expect(page.getByRole("button", { name: /open bag/i })).toBeVisible()
	})

	test("shop lists products and filters by search", async ({ page }) => {
		await page.goto("/shop")
		await expect(page.getByRole("heading", { level: 1, name: "Shop" })).toBeVisible()
		const cards = page.locator("article")
		await expect(cards.first()).toBeVisible()
		await page.getByPlaceholder("Search").fill("zzzz-no-such-piece")
		await expect(page.getByText("Nothing matches")).toBeVisible()
		await expect(page).toHaveURL(/q=zzzz-no-such-piece/)
		await page.getByRole("button", { name: "Clear filters" }).click()
		await expect(cards.first()).toBeVisible()
	})

	test("product page adds a size to the bag", async ({ page }) => {
		const href = await firstProductHref(page)
		await page.goto(href!)
		await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
		const sizes = page.getByRole("radio")
		if ((await sizes.count()) > 1) await sizes.first().click()
		await page.getByRole("button", { name: "Add to bag" }).click()
		const bag = page.getByRole("dialog")
		await expect(bag).toBeVisible()
		await expect(bag.getByText(/bag \(1\)/i)).toBeVisible()
		await bag.getByRole("button", { name: "Increase quantity" }).click()
		await expect(bag.getByText(/bag \(2\)/i)).toBeVisible()
		await bag.getByRole("link", { name: "Checkout" }).click()
		await expect(page).toHaveURL(/\/checkout$/)
	})

	test("checkout validates the form before creating an order", async ({ page }) => {
		const href = await firstProductHref(page)
		await page.goto(href!)
		const sizes = page.getByRole("radio")
		if ((await sizes.count()) > 1) await sizes.first().click()
		await page.getByRole("button", { name: "Add to bag" }).click()
		await page.goto("/checkout")
		await page.getByRole("button", { name: /^pay/i }).click()
		await expect(page.getByText("Enter a valid email for your receipt")).toBeVisible()
		await expect(page.getByText("Enter your street address")).toBeVisible()
	})

	test("music is on by default and the header toggle turns it off for good", async ({ page }) => {
		await page.goto("/about")
		const off = page.getByRole("button", { name: "Turn music off" })
		await expect(off).toHaveAttribute("aria-pressed", "true")
		await off.click()
		await expect(page.getByRole("button", { name: "Turn music on" })).toHaveAttribute("aria-pressed", "false")
		await page.reload()
		await expect(page.getByRole("button", { name: "Turn music on" })).toBeVisible()
	})

	test("phone menu: sound switch and menu search work", async ({ page }, testInfo) => {
		test.skip(testInfo.project.name !== "mobile", "phone layout only")
		await page.goto("/about")
		await page.getByRole("button", { name: "Open menu" }).click()
		const sound = page.getByRole("switch", { name: "Background music" })
		await expect(sound).toHaveAttribute("aria-checked", "true")
		await sound.click()
		await expect(sound).toHaveAttribute("aria-checked", "false")
		await page.getByRole("searchbox", { name: "Search the collection" }).fill("gown")
		await page.keyboard.press("Enter")
		await expect(page).toHaveURL(/\/shop\?q=gown/)
		await expect(page.getByRole("button", { name: "Close menu" })).toBeHidden()
	})

	test("shop filters: in-stock switch and chips update the URL", async ({ page }, testInfo) => {
		await page.goto("/shop")
		const phone = testInfo.project.name === "mobile"
		if (phone) await page.getByRole("button", { name: /filter/i }).click()
		// On phones the filters live in the open sheet; the desktop sidebar copy is hidden.
		const panel = phone ? page.getByRole("dialog") : page.getByRole("complementary", { name: "Filters" })
		await panel.getByRole("switch", { name: "In stock only" }).click()
		await expect(page).toHaveURL(/stock=1/)
		if (phone) await page.getByRole("button", { name: /^show/i }).click()
		const chip = page.getByRole("button", { name: "Remove filter: In stock" })
		await expect(chip).toBeVisible()
		await chip.click()
		await expect(page).not.toHaveURL(/stock=1/)
	})

	test("unknown product shows the styled 404", async ({ page }) => {
		const response = await page.goto("/shop/no-such-piece-anywhere")
		expect(response?.status()).toBe(404)
		await expect(page.getByRole("heading", { name: "Not here" })).toBeVisible()
	})
})
