import { expect, test, type Page } from "@playwright/test";

// Etusivun "Today's meals" -osion E2E-testi: päivän lisätyt ateriat näkyvät, ja syöty-täppä tallentuu.
// Backendin vastaukset annetaan testissä itse (page.route), joten oikeaa backendia ei tarvita.
// Selaimen kello lukitaan keskiviikkoon 11.11.2026, jotta "tämä päivä" on aina sama.

const TODAY = "2026-11-11"; // keskiviikko

// Backendin resepti (RecipeSummaryDto).
function recipe(id: number, name: string) {
  return {
    recipeId: id,
    name,
    url: `https://example.com/recipes/${id}`,
    prepTimeMin: 10,
    cookTimeMin: 5,
    caloriesPerServing: 500,
    proteinPerServing: 30,
    fatPerServing: 15,
    carbsPerServing: 50,
    unmatchedIngredients: [],
    dietWarning: false,
  };
}

/**
 * Kirjautuu sisään valmiilla profiililla. selections = päivän lisätyt ateriat, jotka backend palauttaa.
 * Palauttaa listan syöty-merkinnöistä (PATCH /selections/eaten), jotta testi voi tarkistaa ne.
 */
async function signIn(page: Page, selections: unknown[]): Promise<unknown[]> {
  const eatenRequests: unknown[] = [];
  await page.clock.setFixedTime(new Date(`${TODAY}T10:00:00`));

  await page.route("**/api/auth/me", (route) =>
    route.request().headers().authorization === "Bearer e2e-token"
      ? route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ username: "e2e-user" }) })
      : route.fulfill({ status: 403, body: "" }));
  await page.route("**/api/auth/login", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ username: "e2e-user", token: "e2e-token" }) }));
  await page.route("**/api/profile**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        username: "e2e-user", weight: 70, height: 170, mealsPerDay: 4, gender: "female", goal: "maintain",
        calories: 2000, protein: 120, fat: 70, carbs: 220, diets: [],
      }),
    }));
  // Streakit ja käyttöpäivä, jotta etusivu latautuu ilman virheilmoitusta.
  await page.route("**/api/meal-plan/streaks**", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ current: 0, longest: 0 }) }));
  await page.route("**/api/activity/**", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ current: 1, longest: 1 }) }));
  await page.route("**/api/favorites**", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "[]" }));

  // Päivän ateriat (GET /selections?from=&to=). Syöty-merkintä (PATCH /selections/eaten) kirjataan talteen.
  await page.route("**/api/meal-plan/selections?**", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(selections) }));
  await page.route("**/api/meal-plan/selections/eaten", (route) => {
    eatenRequests.push(route.request().postDataJSON());
    return route.fulfill({ status: 200, body: "" });
  });

  await page.goto("/");
  // Kirjautumaton käyttäjä näkee ensin etusivun, joten lomake avataan headerista.
  await page.getByRole("banner").getByRole("button", { name: "Sign in" }).click();
  await page.getByLabel("Username").fill("e2e-user");
  await page.getByLabel("Password").fill("password-123");
  await page.getByRole("button", { name: "Sign in" }).click();
  return eatenRequests;
}

test("home shows today's added meals and saves the eaten checkbox", async ({ page }) => {
  // Backend palauttaa rivit missä järjestyksessä tahansa; etusivu näyttää ne ateriajärjestyksessä.
  const eatenRequests = await signIn(page, [
    { date: TODAY, mealType: "Lunch", eaten: true, status: "ACCEPTED", recipe: recipe(2, "Lentil soup") },
    { date: TODAY, mealType: "Breakfast", eaten: false, status: "ACCEPTED", recipe: recipe(1, "Overnight oats") },
  ]);

  const section = page.getByRole("region", { name: "Today's meals" });
  await expect(section.locator(".today-meal strong")).toHaveText(["Overnight oats", "Lentil soup"]);
  await expect(section.getByRole("checkbox", { name: "Mark Lentil soup as eaten" })).toBeChecked();

  // Täppä päivittyy heti, ja backendille lähtee syöty-merkintä.
  const breakfast = section.getByRole("checkbox", { name: "Mark Overnight oats as eaten" });
  await breakfast.check();
  await expect(breakfast).toBeChecked();
  await expect.poll(() => eatenRequests).toEqual([{ date: TODAY, mealType: "Breakfast", eaten: true }]);

  // Sydän on mukana jokaisella aterialla.
  await expect(section.getByRole("button", { name: "Add Overnight oats to favourites" })).toBeVisible();
});

test("home tells when no meals are added for today", async ({ page }) => {
  await signIn(page, []);

  const section = page.getByRole("region", { name: "Today's meals" });
  await expect(section).toContainText("No meals added for today yet.");
  await expect(section.getByRole("button", { name: "Open meal plan" })).toBeVisible();
});
