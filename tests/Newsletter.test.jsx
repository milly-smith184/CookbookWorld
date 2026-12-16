
/* Imports the functions required to test the newsletter subscription */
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

import { MemoryRouter } from "react-router-dom";
import Footer from "../src/components/Footer";

/* Creates a mock response that behaves like a real server response */
function createResponse(data, status = 201) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => data
  };
}

/* Renders Footer inside a router because it contains navigation links */
function renderFooter() {
  return render(
    <MemoryRouter>
      <Footer />
    </MemoryRouter>
  );
}

/* Groups the tests for newsletter subscriptions */
describe("Newsletter Subscription", () => {

  /* Replaces the real fetch function before each test */
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  /* Cleans up the rendered components and mocks after each test */
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  /* Checks that the newsletter section and subscription controls are displayed */
  test("should display the newsletter subscription section", () => {

    renderFooter();

    expect(
      screen.getByText(/Join our newsletter for fresh recipes/)
    ).toBeInTheDocument();

    expect(
      screen.getByPlaceholderText("Your Email")
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Subscribe" })
    ).toBeInTheDocument();
  });

  /* Checks that the email field is required and accepts email addresses */
  test("should require an email address before submitting", () => {

    renderFooter();

    const emailInput = screen.getByPlaceholderText("Your Email");

    expect(emailInput).toBeRequired();
    expect(emailInput).toHaveAttribute("type", "email");
  });

  /* Checks that a valid email address can be submitted successfully */
  test("should submit a newsletter subscription successfully", async () => {

    /* Provides a successful response from the newsletter API */
    fetch.mockResolvedValue(
      createResponse({
        message: "Thank you for subscribing to our newsletter!"
      })
    );

    renderFooter();

    /* Enters an email address into the newsletter field */
    fireEvent.change(screen.getByPlaceholderText("Your Email"), {
      target: { value: "customer@example.com" }
    });

    /* Submits the newsletter form */
    fireEvent.click(
      screen.getByRole("button", { name: "Subscribe" })
    );

    /* Checks that the correct backend endpoint was called */
    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        "/api/newsletter/subscribe",
        expect.objectContaining({
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          }
        })
      );
    });

    /* Checks that the entered email address was sent to the server */
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({
      email: "customer@example.com"
    });

    /* Checks that the success message is displayed */
    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent(
      "Thank you for subscribing to our newsletter!"
    );
  });

  /* Checks that the email field is cleared after a successful subscription */
  test("should clear the email field after a successful subscription", async () => {

    fetch.mockResolvedValue(
      createResponse({
        message: "Thank you for subscribing to our newsletter!"
      })
    );

    renderFooter();

    const emailInput = screen.getByPlaceholderText("Your Email");

    /* Enters an email address */
    fireEvent.change(emailInput, {
      target: { value: "customer@example.com" }
    });

    /* Submits the email address */
    fireEvent.click(
      screen.getByRole("button", { name: "Subscribe" })
    );

    /* Waits for the subscription response */
    await screen.findByRole("alert");

    /* Checks that the email field has been cleared */
    await waitFor(() => {
      expect(emailInput).toHaveValue("");
    });
  });

  /* Checks that the server's error message is displayed after a failed subscription */
  test("should display an error when the subscription fails", async () => {

    /* Simulates an email address that is already subscribed */
    fetch.mockResolvedValue(
      createResponse(
        { message: "This email address is already subscribed." },
        409
      )
    );

    renderFooter();

    /* Enters the email address */
    fireEvent.change(screen.getByPlaceholderText("Your Email"), {
      target: { value: "customer@example.com" }
    });

    /* Submits the newsletter form */
    fireEvent.click(
      screen.getByRole("button", { name: "Subscribe" })
    );

    /* Checks that the duplicate subscription message is displayed */
    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent(
      "This email address is already subscribed."
    );
  });

  /* Checks that unexpected network errors are displayed to the visitor */
  test("should display a message when the subscription request fails unexpectedly", async () => {

    /* Simulates a network error */
    fetch.mockRejectedValue(new Error("Network error"));

    renderFooter();

    fireEvent.change(screen.getByPlaceholderText("Your Email"), {
      target: { value: "customer@example.com" }
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Subscribe" })
    );

    /* Checks that the network error is displayed */
    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent("Network error");
  });

  /* Checks that the Subscribe button is disabled while the request is processing */
  test("should disable the subscription button while a request is processing", async () => {

    /* Creates a request that remains pending until manually resolved */
    let resolveRequest;

    fetch.mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve;
      })
    );

    renderFooter();

    /* Enters an email address */
    fireEvent.change(screen.getByPlaceholderText("Your Email"), {
      target: { value: "customer@example.com" }
    });

    /* Submits the newsletter form */
    fireEvent.click(
      screen.getByRole("button", { name: "Subscribe" })
    );

    /* Checks that the button displays the loading message and is disabled */
    expect(
      await screen.findByRole("button", { name: "Please wait..." })
    ).toBeDisabled();

    /* Completes the pending request with a successful response */
    resolveRequest(
      createResponse({
        message: "Thank you for subscribing to our newsletter!"
      })
    );

    /* Checks that the button becomes available again */
    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "Subscribe" })
      ).toBeEnabled();
    });
  });
});
