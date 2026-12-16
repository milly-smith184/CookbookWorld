
/* Imports the functions required to test FoodItem */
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

import FoodItem from "../src/components/FoodItem";
import AuthContext from "../src/context/AuthContext";

/* Captures the navigation state after a user is redirected to Sign In */
function SignInCapture() {
  const location = useLocation();

  return (
    <div data-testid="sign-in-state">
      {JSON.stringify(location.state)}
    </div>
  );
}

/* Creates a mock response that behaves like a real server response */
function createResponse(data, status = 201) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => data
  };
}

/* Renders FoodItem with the required authentication and routing context */
function renderFoodItem(user = null) {

  /* Provides a sample recipe for the tests */
  const food = {
    id: 123,
    title: "Chicken Pasta",
    image: "chicken-pasta.jpg",
    spoonacularScore: 80
  };

  /* Creates a mock function for opening recipe details */
  const setFoodId = vi.fn();

  render(
    <AuthContext.Provider value={{ user }}>
      <MemoryRouter initialEntries={["/FindRecipes"]}>
        <Routes>

          {/* Displays the recipe card */}
          <Route
            path="/FindRecipes"
            element={<FoodItem food={food} setFoodId={setFoodId} />}
          />

          {/* Displays the Sign In page after redirection */}
          <Route path="/SignIn" element={<SignInCapture />} />

        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );

  return { food, setFoodId };
}

/* Groups the tests for individual recipe cards */
describe("Food Item", () => {

  /* Mocks the fetch function before each test */
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  /* Removes rendered components and mocks after each test */
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  /* Checks that the recipe title and image are displayed */
  test("should display the recipe title and image", () => {
    renderFoodItem();

    expect(screen.getByText("Chicken Pasta")).toBeInTheDocument();

    expect(screen.getByAltText("Chicken Pasta")).toHaveAttribute(
      "src",
      "chicken-pasta.jpg"
    );
  });

  /* Checks that the recipe rating is displayed when available */
  test("should display the recipe rating when available", () => {
    renderFoodItem();

    expect(screen.getByText("⭐ 4/5")).toBeInTheDocument();
  });

  /* Checks that a rating is not displayed when no score is provided */
  test("should not display a rating when one is unavailable", () => {

    /* Provides a recipe without a rating */
    const food = {
      id: 123,
      title: "Chicken Pasta",
      image: "chicken-pasta.jpg"
    };

    render(
      <AuthContext.Provider value={{ user: null }}>
        <MemoryRouter>
          <FoodItem food={food} setFoodId={vi.fn()} />
        </MemoryRouter>
      </AuthContext.Provider>
    );

    expect(screen.queryByText(/⭐/)).not.toBeInTheDocument();
  });

  /* Checks that logged-out users are redirected to Sign In */
  test("should redirect logged-out users to Sign In when saving a recipe", () => {
    renderFoodItem(null);

    /* Attempts to save a recipe without being logged in */
    fireEvent.click(
      screen.getByRole("button", { name: "Save this recipe" })
    );

    /* Checks that the return page is stored in the navigation state */
    expect(screen.getByTestId("sign-in-state")).toHaveTextContent(
      '"returnTo":"/FindRecipes"'
    );

    /* Checks that the selected recipe ID is stored */
    expect(screen.getByTestId("sign-in-state")).toHaveTextContent(
      '"foodId":123'
    );

    /* Checks that the recipe should be saved after signing in */
    expect(screen.getByTestId("sign-in-state")).toHaveTextContent(
      '"saveRecipe":true'
    );

    /* Confirms that no save request was sent */
    expect(fetch).not.toHaveBeenCalled();
  });

  /* Checks that logged-in users can save recipes to their favourites */
  test("should save a recipe for a logged-in user", async () => {

    /* Provides a successful response from the favourites API */
    fetch.mockResolvedValue(
      createResponse({ message: "Recipe added to favourites." })
    );

    renderFoodItem({ id: 1 });

    /* Clicks the save recipe button */
    fireEvent.click(
      screen.getByRole("button", { name: "Save this recipe" })
    );

    /* Checks that the correct API endpoint is called */
    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        "/api/favourites",
        expect.objectContaining({
          method: "POST",
          credentials: "include"
        })
      );
    });

    /* Checks that the correct recipe information is sent to the server */
    const requestOptions = fetch.mock.calls[0][1];
    const requestBody = JSON.parse(requestOptions.body);

    expect(requestBody).toEqual({
      spoonacular_recipe_id: 123,
      recipe_title: "Chicken Pasta",
      recipe_image: "chicken-pasta.jpg"
    });

    /* Checks that the success message is displayed */
    expect(
      await screen.findByText("Recipe added to favourites.")
    ).toBeInTheDocument();

    /* Checks that the save button changes to its saved state */
    expect(
      screen.getByRole("button", { name: "Recipe saved" })
    ).toBeDisabled();
  });

  /* Checks that the correct message appears when a recipe is already saved */
  test("should display a message when the recipe is already in favourites", async () => {

    /* Returns status 200 to indicate that the recipe already exists */
    fetch.mockResolvedValue(
      createResponse({ message: "Recipe already saved." }, 200)
    );

    renderFoodItem({ id: 1 });

    fireEvent.click(
      screen.getByRole("button", { name: "Save this recipe" })
    );

    expect(
      await screen.findByText("Recipe already in favourites.")
    ).toBeInTheDocument();
  });

  /* Checks that an error message is displayed when saving fails */
  test("should display an error when the recipe cannot be saved", async () => {

    /* Provides a failed response from the favourites API */
    fetch.mockResolvedValue(
      createResponse(
        { message: "Unable to save recipe." },
        500
      )
    );

    /* Suppresses the expected console error during the test */
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    renderFoodItem({ id: 1 });

    fireEvent.click(
      screen.getByRole("button", { name: "Save this recipe" })
    );

    expect(
      await screen.findByText("Unable to save recipe.")
    ).toBeInTheDocument();

    consoleError.mockRestore();
  });

  /* Checks that the selected recipe ID is passed to the parent component */
  test("should open the selected recipe when View Recipe is clicked", () => {
    const { setFoodId } = renderFoodItem();

    fireEvent.click(
      screen.getByRole("button", { name: "View Recipe" })
    );

    expect(setFoodId).toHaveBeenCalledWith(123);
  });
});
