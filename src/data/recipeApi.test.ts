import { afterEach, describe, expect, it, vi } from "vitest";
import { getRecipeDetails, toMeal, type BackendRecipe } from "./recipeApi";

afterEach(() => {
  vi.unstubAllGlobals();
});

const recipe: BackendRecipe = {
  recipeId: 7,
  name: "Soup",
  url: "/recipes/7",
  prepTimeMin: 5,
  cookTimeMin: 20,
  caloriesPerServing: 480.4,
  proteinPerServing: 24.6,
  fatPerServing: 10.2,
  carbsPerServing: 50.8,
  unmatchedIngredients: [],
  dietWarning: false,
};

describe("toMeal", () => {
  it("maps nutrition, preparation time, and absent vegan swaps", () => {
    expect(toMeal({ ...recipe, prepTimeMin: null, cookTimeMin: null }, "Lunch", "🥗")).toMatchObject({
      icon: "🥗",
      type: "Lunch",
      calories: 480,
      protein: 25,
      fat: 10,
      carbs: 51,
      time: 0,
      veganSwapIngredients: [],
    });
  });

  it("preserves vegan swap suggestions", () => {
    expect(toMeal({ ...recipe, veganSwapIngredients: ["butter"] }, "Dinner", "🍲").veganSwapIngredients)
      .toEqual(["butter"]);
  });
});

describe("getRecipeDetails", () => {
  it("returns recipe ingredients and instructions", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(
      JSON.stringify({ ingredients: ["carrot"], instructions: ["Chop"] }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    )));

    await expect(getRecipeDetails(7)).resolves.toEqual({
      ingredients: ["carrot"],
      instructions: ["Chop"],
    });
  });

  it("throws when loading recipe details fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 404 })));

    await expect(getRecipeDetails(7)).rejects.toThrow("Recipe details loading failed");
  });
});
