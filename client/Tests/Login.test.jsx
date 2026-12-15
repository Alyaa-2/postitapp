import { describe, it, expect } from "vitest";
import { screen, fireEvent } from "@testing-library/react";
import Login from "../src/Components/Login";
import { renderWithProviders } from "./test-utils";

describe("Login", () => {
  //Test Case 1: the page is rendered with its heading and the Login button
  it("should render the heading and the Login button", () => {
    renderWithProviders(<Login />);
    const heading = screen.getByRole("heading", { level: 1 });
    expect(heading).toHaveTextContent(/campus lost & found/i);
    const button = screen.getByRole("button", { name: /^login$/i });
    expect(button).toBeInTheDocument();
  });

  //Test Case 2: the email and password inputs exist and have the right type
  it("should have an email field and a password field", () => {
    renderWithProviders(<Login />);
    expect(screen.getByPlaceholderText("student@university.edu")).toHaveAttribute("type", "email");
    expect(screen.getByPlaceholderText("Password")).toHaveAttribute("type", "password");
  });

  //Test Case 3: submitting the empty form shows the yup validation messages
  it("should show validation errors when the form is empty", async () => {
    renderWithProviders(<Login />);
    fireEvent.click(screen.getByRole("button", { name: /^login$/i }));
    expect(await screen.findByText(/email is required/i)).toBeInTheDocument();
    expect(await screen.findByText(/password is required/i)).toBeInTheDocument();
  });
});
