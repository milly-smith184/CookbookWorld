
/* Imports the functions required for testing the FoodList component */
import {
  describe,
  test,
  expect,
  vi,
  beforeEach
} from "vitest";

import {
  render,
  screen,
  fireEvent
} from "@testing-library/react";

import FoodList from "../src/components/FoodList";

/* Replaces FoodItem with a simple component for testing the food list */
vi.mock("../src/components/FoodItem", () => ({
  default: ({ food, setFoodId }) => (
    <div data-testid="food-item">
      <p>{food.title}</p>

      {/* Simulates opening the selected recipe */}
      <button onClick={() => setFoodId(food.id)}>
        View Recipe
      </button>
    </div>
  )
}));

/* Groups the tests for displaying recipes and navigating between pages */
describe("Food List and Pagination", () => {

  /* Creates mock functions for the recipe and pagination actions */
  const mockSetFoodId = vi.fn();
  const mockSetCurrentPage = vi.fn();

  /* Provides sample recipes to use throughout the tests */
  const foodData = [
    { id: 1, title: "Chicken Pasta" },
    { id: 2, title: "Vegetable Soup" },
    { id: 3, title: "Beef Stew" }
  ];

  /* Clears previous mock function calls before each test */
  beforeEach(() => {
    vi.clearAllMocks();
  });

  /* Checks that all recipes returned by the search are displayed */
  test("should display all recipe cards provided", () => {
    render(
      <FoodList
        foodData={foodData}
        setFoodId={mockSetFoodId}
        currentPage={1}
        setCurrentPage={mockSetCurrentPage}
        totalPages={1}
      />
    );

    expect(screen.getAllByTestId("food-item")).toHaveLength(3);
    expect(screen.getByText("Chicken Pasta")).toBeInTheDocument();
    expect(screen.getByText("Vegetable Soup")).toBeInTheDocument();
    expect(screen.getByText("Beef Stew")).toBeInTheDocument();
  });

  /* Checks that selecting View Recipe passes the correct recipe ID */
  test("should open the selected recipe when View Recipe is clicked", () => {
    render(
      <FoodList
        foodData={foodData}
        setFoodId={mockSetFoodId}
        currentPage={1}
        setCurrentPage={mockSetCurrentPage}
        totalPages={1}
      />
    );

    /* Selects the first recipe */
    fireEvent.click(
      screen.getAllByRole("button", { name: "View Recipe" })[0]
    );

    expect(mockSetFoodId).toHaveBeenCalledWith(1);
  });

  /* Checks that pagination appears when multiple pages of recipes exist */
  test("should display pagination when there is more than one page", () => {
    render(
      <FoodList
        foodData={foodData}
        setFoodId={mockSetFoodId}
        currentPage={1}
        setCurrentPage={mockSetCurrentPage}
        totalPages={3}
      />
    );

    expect(screen.getByRole("button", { name: "1" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "2" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "3" })).toBeInTheDocument();
  });

  /* Checks that pagination is hidden when only one page of recipes exists */
  test("should not display pagination when there is only one page", () => {
    render(
      <FoodList
        foodData={foodData}
        setFoodId={mockSetFoodId}
        currentPage={1}
        setCurrentPage={mockSetCurrentPage}
        totalPages={1}
      />
    );

    expect(
      screen.queryByRole("button", { name: "Next" })
    ).not.toBeInTheDocument();

    expect(
      screen.queryByRole("button", { name: "Previous" })
    ).not.toBeInTheDocument();
  });

  /* Checks that selecting a page number updates the current page */
  test("should change the current page when a page number is selected", () => {
    render(
      <FoodList
        foodData={foodData}
        setFoodId={mockSetFoodId}
        currentPage={1}
        setCurrentPage={mockSetCurrentPage}
        totalPages={5}
      />
    );

    /* Selects page 3 */
    fireEvent.click(screen.getByRole("button", { name: "3" }));

    expect(mockSetCurrentPage).toHaveBeenCalledWith(3);

    /* Checks that the page change scrolls the website to the top */
    expect(window.scrollTo).toHaveBeenCalledWith({
      top: 0,
      behavior: "smooth"
    });
  });

  /* Checks that Previous is disabled on the first page group */
  test("should disable Previous on the first page group", () => {
    render(
      <FoodList
        foodData={foodData}
        setFoodId={mockSetFoodId}
        currentPage={1}
        setCurrentPage={mockSetCurrentPage}
        totalPages={10}
      />
    );

    expect(
      screen.getByRole("button", { name: "Previous" })
    ).toBeDisabled();
  });

  /* Checks that Next moves the user to the following group of five pages */
  test("should navigate to the next group of five pages", () => {
    render(
      <FoodList
        foodData={foodData}
        setFoodId={mockSetFoodId}
        currentPage={1}
        setCurrentPage={mockSetCurrentPage}
        totalPages={10}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Next" }));

    /* The next page group begins at page 6 */
    expect(mockSetCurrentPage).toHaveBeenCalledWith(6);
  });

  /* Checks that Previous returns the user to the preceding page group */
  test("should navigate to the previous group of pages", () => {
    render(
      <FoodList
        foodData={foodData}
        setFoodId={mockSetFoodId}
        currentPage={6}
        setCurrentPage={mockSetCurrentPage}
        totalPages={10}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Previous" }));

    /* The previous page group ends at page 5 */
    expect(mockSetCurrentPage).toHaveBeenCalledWith(5);
  });

  /* Checks that Next is disabled when the final page group is displayed */
  test("should disable Next on the final page group", () => {
    render(
      <FoodList
        foodData={foodData}
        setFoodId={mockSetFoodId}
        currentPage={6}
        setCurrentPage={mockSetCurrentPage}
        totalPages={10}
      />
    );

    expect(
      screen.getByRole("button", { name: "Next" })
    ).toBeDisabled();
  });

  /* Checks that no more than five page numbers appear in one group */
  test("should display no more than five page numbers in a group", () => {
    render(
      <FoodList
        foodData={foodData}
        setFoodId={mockSetFoodId}
        currentPage={1}
        setCurrentPage={mockSetCurrentPage}
        totalPages={12}
      />
    );

    expect(screen.getByRole("button", { name: "1" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "5" })).toBeInTheDocument();

    /* Page 6 belongs to the next group */
    expect(
      screen.queryByRole("button", { name: "6" })
    ).not.toBeInTheDocument();
  });
});
