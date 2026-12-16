
/* Imports the functions required to test RecipeDetails */
import {
  describe,
  test,
  expect,
  vi,
  beforeEach,
  afterEach
} from "vitest";

import {
  render,
  screen,
  fireEvent,
  waitFor,
  cleanup
} from "@testing-library/react";

import {
  MemoryRouter,
  Routes,
  Route,
  useLocation
} from "react-router-dom";

import RecipeDetails from "../src/components/RecipeDetails";
import AuthContext from "../src/context/AuthContext";

/* Replaces ItemList so the recipe details can be tested independently */
vi.mock("../src/components/ItemList", () => ({
  default: () => (
    <div data-testid="ingredients-list">
      Recipe ingredients
    </div>
  )
}));

/* Captures the navigation state after redirecting to Sign In */
function SignInCapture() {
  const location = useLocation();

  return (
    <div data-testid="sign-in-state">
      {JSON.stringify(location.state)}
    </div>
  );
}

/* Provides sample recipe information returned by the Spoonacular API */
const sampleRecipe = {
  id: 123,
  title: "Chicken Pasta",
  image: "chicken-pasta.jpg",
  readyInMinutes: 30,
  servings: 4,
  vegan: false,
  vegetarian: false,
  diets: ["gluten free"],
  analyzedInstructions: [
    {
      steps: [
        { step: "Boil the pasta." },
        { step: "Cook the chicken." }
      ]
    }
  ]
};

/* Creates a mock response that behaves like a real API response */
function createResponse(data, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => data
  };
}

/* Renders RecipeDetails with the required authentication and routing context */
function renderRecipeDetails({
  user = null,
  onBack = vi.fn(),
  showSaveButton = true,
  initialState = null
} = {}) {

  render(
    <AuthContext.Provider value={{ user }}>
      <MemoryRouter
        initialEntries={[
          {
            pathname: "/FindRecipes",
            state: initialState
          }
        ]}
      >
        <Routes>

          {/* Displays the selected recipe */}
          <Route
            path="/FindRecipes"
            element={
              <RecipeDetails
                foodId={123}
                onBack={onBack}
                showSaveButton={showSaveButton}
              />
            }
          />

          {/* Displays the Sign In page after redirection */}
          <Route path="/SignIn" element={<SignInCapture />} />

        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );

  return { onBack };
}

/* Groups the tests for recipe details and saving favourites */
describe("Recipe Details", () => {

  /* Mocks the fetch function before each test */
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  /* Cleans up the rendered components and mocks after each test */
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  /* Checks that the recipe information is retrieved and displayed */
  test("should retrieve and display recipe information", async () => {

    fetch.mockResolvedValue(createResponse(sampleRecipe));

    renderRecipeDetails();

    /* Checks that the recipe title is displayed */
    expect(await screen.findByText("Chicken Pasta")).toBeInTheDocument();

    /* Checks that the cooking time and servings are displayed */
    expect(screen.getByText(/Ready In:/)).toBeInTheDocument();
    expect(screen.getByText(/30 Minutes/)).toBeInTheDocument();
    expect(screen.getByText(/Servings:/)).toBeInTheDocument();
    expect(screen.getByText("4")).toBeInTheDocument();
  });

  /* Checks that the selected recipe image is displayed */
  test("should display the recipe image", async () => {

    fetch.mockResolvedValue(createResponse(sampleRecipe));

    renderRecipeDetails();

    const image = await screen.findByAltText(
      "Image of the recipe that was selected"
    );

    expect(image).toHaveAttribute("src", "chicken-pasta.jpg");
  });

  /* Checks that the recipe ingredients section is displayed */
  test("should display the recipe ingredients", async () => {

    fetch.mockResolvedValue(createResponse(sampleRecipe));

    renderRecipeDetails();

    expect(
      await screen.findByTestId("ingredients-list")
    ).toBeInTheDocument();
  });

  /* Checks that the recipe instructions are displayed */
  test("should display the recipe instructions", async () => {

    fetch.mockResolvedValue(createResponse(sampleRecipe));

    renderRecipeDetails();

    expect(
      await screen.findByText("Boil the pasta.")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Cook the chicken.")
    ).toBeInTheDocument();
  });

  /* Checks that a message appears when the recipe has no instructions */
  test("should display a message when no recipe instructions are available", async () => {

    fetch.mockResolvedValue(
      createResponse({
        ...sampleRecipe,
        analyzedInstructions: []
      })
    );

    renderRecipeDetails();

    expect(
      await screen.findByText("No instructions available for this recipe.")
    ).toBeInTheDocument();
  });

  /* Checks that the back button returns the user to the previous view */
  test("should call the back function when the back button is clicked", async () => {

    fetch.mockResolvedValue(createResponse(sampleRecipe));

    const { onBack } = renderRecipeDetails();

    await screen.findByText("Chicken Pasta");

    /* Clicks the Back to Search button */
    fireEvent.click(
      screen.getByRole("button", { name: /Back to Search/ })
    );

    expect(onBack).toHaveBeenCalled();
  });

  /* Checks that logged-out users are redirected to Sign In when saving */
  test("should redirect logged-out users to Sign In when saving a recipe", () => {

    fetch.mockResolvedValue(createResponse(sampleRecipe));

    renderRecipeDetails({ user: null });

    /* Attempts to save the recipe without being logged in */
    fireEvent.click(
      screen.getByRole("button", { name: "Save recipe" })
    );

    /* Checks that the user will return to Find Recipes */
    expect(screen.getByTestId("sign-in-state")).toHaveTextContent(
      '"returnTo":"/FindRecipes"'
    );

    /* Checks that the selected recipe ID is preserved */
    expect(screen.getByTestId("sign-in-state")).toHaveTextContent(
      '"foodId":123'
    );

    /* Checks that the recipe is marked for saving after login */
    expect(screen.getByTestId("sign-in-state")).toHaveTextContent(
      '"saveRecipe":true'
    );
  });

  /* Checks that logged-in users can save a recipe to their favourites */
  test("should save the recipe for a logged-in user", async () => {

    /* Provides the recipe details first, followed by a successful save response */
    fetch
      .mockResolvedValueOnce(createResponse(sampleRecipe))
      .mockResolvedValueOnce(
        createResponse(
          { message: "Recipe added to favourites." },
          201
        )
      );

    renderRecipeDetails({ user: { id: 1 } });

    /* Waits until the recipe details have loaded */
    await screen.findByText("Chicken Pasta");

    /* Clicks the save recipe button */
    fireEvent.click(
      screen.getByRole("button", { name: "Save recipe" })
    );

    /* Waits for the recipe to be saved */
    await waitFor(() => {
      expect(fetch).toHaveBeenCalledTimes(2);
    });

    /* Checks that the favourites API endpoint was used */
    const saveRequest = fetch.mock.calls[1];

    expect(saveRequest[0]).toBe("/api/favourites");
    expect(saveRequest[1].method).toBe("POST");
    expect(saveRequest[1].credentials).toBe("include");

    /* Checks that the correct recipe information was sent */
    expect(JSON.parse(saveRequest[1].body)).toEqual({
      spoonacular_recipe_id: 123,
      recipe_title: "Chicken Pasta",
      recipe_image: "chicken-pasta.jpg"
    });

    /* Checks that the successful save message appears */
    expect(
      await screen.findByText("Recipe added to favourites.")
    ).toBeInTheDocument();
  });

  /* Checks that the save button can be hidden when not required */
  test("should hide the save button when showSaveButton is false", async () => {

    fetch.mockResolvedValue(createResponse(sampleRecipe));

    renderRecipeDetails({ showSaveButton: false });

    await screen.findByText("Chicken Pasta");

    expect(
      screen.queryByRole("button", { name: "Save recipe" })
    ).not.toBeInTheDocument();
  });
});
