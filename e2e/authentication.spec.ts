import { expect, test } from "@playwright/test";

test("user can sign in and open the profile", async ({ page }) => {
  await page.route("**/api/auth/me", async (route) => {
    if (route.request().headers().authorization === "Bearer e2e-token") {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ username: "e2e-user" }),
      });
      return;
    }
    await route.fulfill({ status: 403, body: "" });
  });
  await page.route("**/api/auth/login", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ username: "e2e-user", token: "e2e-token" }),
    });
  });
  await page.route("**/api/profile**", async (route) => {
    expect(route.request().headers().authorization).toBe("Bearer e2e-token");
    if (route.request().method() === "GET") {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ username: "e2e-user", diets: [] }),
      });
      return;
    }
    await route.fulfill({ status: 200, contentType: "application/json", body: "{}" });
  });

  await page.goto("/");
  // Kirjautumaton käyttäjä näkee ensin etusivun, joten lomake avataan headerista.
  await page.getByRole("banner").getByRole("button", { name: "Sign in" }).click();
  await page.getByLabel("Username").fill("e2e-user");
  await page.getByLabel("Password").fill("password-123");
  await page.getByRole("button", { name: "Sign in" }).click();

  await expect(page.getByRole("button", { name: "Open profile" })).toBeVisible();
  await page.getByRole("button", { name: "Open profile" }).click();
  await expect(page.getByRole("heading", { name: "Hello, e2e-user!" })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("button", { name: "Open profile" })).toBeVisible();
});

test("expired session during profile save asks the user to sign in again", async ({ page }) => {
  await page.route("**/api/auth/me", async (route) => {
    await route.fulfill({ status: 401, body: "" });
  });
  await page.route("**/api/auth/login", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ username: "e2e-user", token: "e2e-token" }),
    });
  });
  await page.route("**/api/profile**", async (route) => {
    if (route.request().method() === "GET") {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ username: "e2e-user", diets: [] }),
      });
      return;
    }
    await route.fulfill({ status: 401, body: "" });
  });

  await page.goto("/");
  // Kirjautumaton käyttäjä näkee ensin etusivun, joten lomake avataan headerista.
  await page.getByRole("banner").getByRole("button", { name: "Sign in" }).click();
  await page.getByLabel("Username").fill("e2e-user");
  await page.getByLabel("Password").fill("password-123");
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.getByRole("button", { name: "Open profile" }).click();
  await page.getByRole("button", { name: "Save changes" }).click();

  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  await expect(page.getByRole("alert")).toHaveText("Your session has expired. Please sign in again.");
});

test("signed-out user cannot see protected pages and sees them after signing in", async ({ page }) => {
  await page.route("**/api/auth/me", async (route) => {
    await route.fulfill({ status: 401, body: "" });
  });
  await page.route("**/api/auth/login", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ username: "e2e-user", token: "e2e-token" }),
    });
  });
  await page.route("**/api/profile**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ username: "e2e-user", diets: [] }),
    });
  });

  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Eat well/ })).toBeVisible();
  await expect(page.getByRole("button", { name: "Sign in / Register" })).toBeVisible();
  await expect(page.getByLabel("Username")).toHaveCount(0);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Open menu" }).click();
  const navigation = page.getByRole("navigation");
  await expect(navigation.getByRole("button", { name: "Meal plan" })).toHaveCount(0);
  await expect(navigation.getByRole("button", { name: "My recipes" })).toHaveCount(0);
  await expect(navigation.getByRole("button", { name: "Calendar" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Open meal plan" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "My recipes" })).toHaveCount(0);

  await page.getByRole("banner").getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  await page.getByLabel("Username").fill("e2e-user");
  await page.getByLabel("Password").fill("password-123");
  await page.getByRole("button", { name: "Sign in" }).click();

  await expect(page.getByRole("button", { name: "Open profile" })).toBeVisible();
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(navigation.getByRole("button", { name: "Meal plan" })).toBeVisible();
  await expect(navigation.getByRole("button", { name: "My recipes" })).toBeVisible();
  await expect(navigation.getByRole("button", { name: "Calendar" })).toBeVisible();
  await navigation.getByRole("button", { name: "Meal plan" }).click();
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(navigation.getByRole("button", { name: "Meal plan" })).toHaveClass(/active/);
});

test("sign in shows a clear message when the server cannot be reached", async ({ page }) => {
  // Kirjautumaton käyttäjä, ja kirjautumispyyntö katkeaa ilman vastausta (kuten verkon tai backendin ollessa poissa).
  await page.route("**/api/auth/me", (route) => route.fulfill({ status: 403, body: "" }));
  await page.route("**/api/auth/login", (route) => route.abort("failed"));

  await page.goto("/");
  await page.getByRole("banner").getByRole("button", { name: "Sign in" }).click();
  await page.getByLabel("Username").fill("e2e-user");
  await page.getByLabel("Password").fill("password-123");
  await page.getByRole("button", { name: "Sign in" }).click();

  // Selaimen tekninen virheteksti (esim. "Failed to fetch") korvataan käyttäjälle ymmärrettävällä viestillä.
  await expect(page.getByRole("alert")).toHaveText(
    "Could not connect to Meal Planner. Check your internet connection and try again in a moment.");
});
