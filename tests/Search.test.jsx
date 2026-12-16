
/* Imports the functions needed to create and run the tests */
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

import { useState } from "react";
import Search from "../src/components/Search";

/* Provides the state required by the Search component during testing */
function SearchHarness({ initialQuery = "", initialPage = 1 }) {

  /* Stores the search criteria and pagination information */
  const [query, setQuery] = useState(initialQuery);
  const [ingredients, setIngredients] = useState("");
  const [diet, setDiet] = useState("");
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [maxReadyTime, setMaxReadyTime] = useState("");

  /* Stores the recipe results returned by the API */
  const [foodData, setFoodData] = useState([]);
  const [totalResults, setTotalResults] = useState(0);

  return (
    <>
      {/* Renders the Search component with the required state and functions */}
      <Search
        query={query}
        setQuery={setQuery}
        ingredients={ingredients}
        setIngredients={setIngredients}
        diet={diet}
        setDiet={setDiet}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        setFoodData={setFoodData}
        setTotalResults={setTotalResults}
        maxReadyTime={maxReadyTime}
        setMaxReadyTime={setMaxReadyTime}
      />

      {/* Displays the state values so they can be checked during testing */}
      <p data-testid="current-page">{currentPage}</p>
      <p data-testid="food-data">{JSON.stringify(foodData)}</p>
      <p data-testid="total-results">{totalResults}</p>
    </>
  );
}

/* Creates a mock response that behaves like a real API response */
function createResponse(data, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => data
  };
}

/* Groups the tests for recipe searching and filtering */
describe("Recipe Search and Filtering", () => {

  /* Replaces the real fetch function before each test */
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  /* Cleans up the rendered components and mocked functions after each test */
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  /* Checks that an empty search does not send an API request */
  test("should not make an API request when no search criteria are provided", () => {
    render(<SearchHarness />);

    expect(fetch).not.toHaveBeenCalled();
  });

  /* Checks that recipes can be searched using their names */
  test("should search for recipes using the recipe name", async () => {

    /* Provides a successful mock response from the recipe API */
    fetch.mockResolvedValue(
      createResponse({
        results: [{ id: 1, title: "Chicken Pasta" }],
        totalResults: 1
      })
    );

    render(<SearchHarness />);

    /* Enters a recipe name into the search field */
    fireEvent.change(
      screen.getByPlaceholderText("Search for a recipe..."),
      { target: { value: "chicken pasta" } }
    );

    /* Waits for the API request to be made */
    await waitFor(() => {
      expect(fetch).toHaveBeenCalled();
    });

    /* Checks that the correct recipe name was included in the request */
    const requestUrl = new URL(fetch.mock.calls[0][0]);

    expect(requestUrl.searchParams.get("query")).toBe("chicken pasta");
    expect(requestUrl.searchParams.get("number")).toBe("9");
    expect(requestUrl.searchParams.get("addRecipeInformation")).toBe("true");

    /* Checks that the returned recipes are displayed in the component state */
    await waitFor(() => {
      expect(screen.getByTestId("food-data")).toHaveTextContent(
        "Chicken Pasta"
      );
    });

    expect(screen.getByTestId("total-results")).toHaveTextContent("1");
  });

  /* Checks that recipes can be searched using multiple ingredients */
  test("should search for recipes using multiple ingredients", async () => {

    /* Provides a successful response containing a matching recipe */
    fetch.mockResolvedValue(
      createResponse({
        results: [{ id: 2, title: "Chicken Vegetable Soup" }],
        totalResults: 1
      })
    );

    render(<SearchHarness />);

    /* Enters multiple ingredients into the ingredient search field */
    fireEvent.change(
      screen.getByPlaceholderText(
        "Enter ingredients (e.g. chicken, potatoes, carrots)"
      ),
      { target: { value: "chicken, potatoes, carrots" } }
    );

    await waitFor(() => {
      expect(fetch).toHaveBeenCalled();
    });

    /* Checks that the ingredients were included in the API request */
    const requestUrl = new URL(fetch.mock.calls[0][0]);

    expect(requestUrl.searchParams.get("includeIngredients")).toBe(
      "chicken, potatoes, carrots"
    );
  });

  /* Checks that recipes can be filtered according to dietary preferences */
  test("should filter recipes using the selected dietary preference", async () => {

    /* Provides a successful response from the recipe API */
    fetch.mockResolvedValue(
      createResponse({
        results: [{ id: 3, title: "Vegan Salad" }],
        totalResults: 1
      })
    );

    render(<SearchHarness />);

    /* Selects the vegan dietary preference */
    fireEvent.change(screen.getByDisplayValue("All diets"), {
      target: { value: "vegan" }
    });

    await waitFor(() => {
      expect(fetch).toHaveBeenCalled();
    });

    /* Checks that the selected diet was included in the request */
    const requestUrl = new URL(fetch.mock.calls[0][0]);

    expect(requestUrl.searchParams.get("diet")).toBe("vegan");
  });

  /* Checks that recipes can be filtered according to cooking time */
  test("should filter recipes using the selected cooking time", async () => {

    /* Provides a successful response containing a quick recipe */
    fetch.mockResolvedValue(
      createResponse({
        results: [{ id: 4, title: "Quick Pasta" }],
        totalResults: 1
      })
    );

    render(<SearchHarness />);

    /* Selects a maximum cooking time of 30 minutes */
    fireEvent.change(screen.getByDisplayValue("Any Cooking Time"), {
      target: { value: "30" }
    });

    await waitFor(() => {
      expect(fetch).toHaveBeenCalled();
    });

    /* Checks that the cooking time was included in the API request */
    const requestUrl = new URL(fetch.mock.calls[0][0]);

    expect(requestUrl.searchParams.get("maxReadyTime")).toBe("30");
  });

  /* Checks that cooking time can be used without other search criteria */
  test("should allow recipes to be searched using cooking time alone", async () => {

    /* Provides a successful response containing a quick breakfast recipe */
    fetch.mockResolvedValue(
      createResponse({
        results: [{ id: 5, title: "Quick Breakfast" }],
        totalResults: 1
      })
    );

    render(<SearchHarness />);

    /* Selects a maximum cooking time of 15 minutes */
    fireEvent.change(screen.getByDisplayValue("Any Cooking Time"), {
      target: { value: "15" }
    });

    await waitFor(() => {
      expect(fetch).toHaveBeenCalled();
    });

    /* Checks that cooking time is the only search criterion */
    const requestUrl = new URL(fetch.mock.calls[0][0]);

    expect(requestUrl.searchParams.get("maxReadyTime")).toBe("15");
    expect(requestUrl.searchParams.has("query")).toBe(false);
    expect(requestUrl.searchParams.has("includeIngredients")).toBe(false);
    expect(requestUrl.searchParams.has("diet")).toBe(false);
  });

  /* Checks that changing the search criteria returns the user to page 1 */
  test("should reset the current page to page 1 when search criteria change", async () => {

    /* Provides an empty successful response */
    fetch.mockResolvedValue(
      createResponse({
        results: [],
        totalResults: 0
      })
    );

    /* Starts the search on page 3 */
    render(<SearchHarness initialQuery="pasta" initialPage={3} />);

    /* Changes the recipe search term */
    fireEvent.change(
      screen.getByPlaceholderText("Search for a recipe..."),
      { target: { value: "pizza" } }
    );

    /* Checks that the current page has been reset */
    expect(screen.getByTestId("current-page")).toHaveTextContent("1");
  });

  /* Checks that the correct number of recipes is skipped on later pages */
  test("should use the correct offset when searching on another page", async () => {

    fetch.mockResolvedValue(
      createResponse({
        results: [],
        totalResults: 20
      })
    );

    /* Starts the search on page 2 */
    render(<SearchHarness initialQuery="pasta" initialPage={2} />);

    await waitFor(() => {
      expect(fetch).toHaveBeenCalled();
    });

    /* Checks that page 2 skips the first 9 recipes */
    const requestUrl = new URL(fetch.mock.calls[0][0]);

    expect(requestUrl.searchParams.get("offset")).toBe("9");
  });

  /* Checks that an API error is displayed to the user */
  test("should display an error when the recipe search request fails", async () => {

    /* Provides a failed response from the recipe API */
    fetch.mockResolvedValue(
      createResponse(
        { message: "Unable to retrieve recipes." },
        500
      )
    );

    /* Prevents the expected error from cluttering the test output */
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    render(<SearchHarness />);

    /* Searches for a recipe */
    fireEvent.change(
      screen.getByPlaceholderText("Search for a recipe..."),
      { target: { value: "pasta" } }
    );

    /* Checks that the error message is displayed */
    expect(
      await screen.findByText("Unable to retrieve recipes.")
    ).toBeInTheDocument();

    consoleError.mockRestore();
  });
});
