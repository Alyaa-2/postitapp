import { describe, it, expect } from "vitest";
import { screen, fireEvent } from "@testing-library/react";
import Register from "../src/Components/Register";
import { renderWithProviders } from "./test-utils";

describe("Register", () => {
  //Test Case 1: all four inputs and the Register button are shown
  it("should render the four inputs and the Register button", () => {
    renderWithProviders(<Register />);
    expect(screen.getByPlaceholderText("Full name")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("student@university.edu")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Password")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Confirm password")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^register$/i })).toBeInTheDocument();
  });

  //Test Case 2: two different passwords are rejected by the validation
  it("should show an error when the passwords do not match", async () => {
    renderWithProviders(<Register />);
    fireEvent.change(screen.getByPlaceholderText("Full name"), { target: { value: "Sara" } });
    fireEvent.change(screen.getByPlaceholderText("student@university.edu"), {
      target: { value: "sara@university.edu" },
    });
    fireEvent.change(screen.getByPlaceholderText("Password"), { target: { value: "abcd1234" } });
    fireEvent.change(screen.getByPlaceholderText("Confirm password"), {
      target: { value: "different" },
    });
    fireEvent.click(screen.getByRole("button", { name: /^register$/i }));
    expect(await screen.findByText(/passwords do not match/i)).toBeInTheDocument();
  });
});
