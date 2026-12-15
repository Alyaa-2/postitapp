import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import ItemCard from "../src/Components/ItemCard";
import { renderWithProviders } from "./test-utils";

const item = {
  _id: "1",
  title: "Black iPhone 13",
  category: "Electronics",
  status: "Lost",
  location: "Library, 2nd Floor",
  date: "2026-11-09T00:00:00.000Z",
};

describe("ItemCard", () => {
  //Test Case 1: the card shows the data of the item
  it("should show the title, status and place of the item", () => {
    renderWithProviders(<ItemCard item={item} />);
    expect(screen.getByText("Black iPhone 13")).toBeInTheDocument();
    expect(screen.getByText("Lost")).toBeInTheDocument();
    expect(screen.queryByText(/library, 2nd floor/i)).toBeInTheDocument();
    expect(screen.getByRole("link")).toHaveClass("lf-card"); // the whole card opens the details page
  });

  //Test Case 2: Edit and Delete are only shown on the My Items page (withActions)
  it("should not show Edit and Delete buttons by default", () => {
    renderWithProviders(<ItemCard item={item} />);
    expect(screen.queryByRole("button", { name: /edit/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /delete/i })).not.toBeInTheDocument();
  });

  it("should show Edit and Delete buttons when withActions is set", () => {
    renderWithProviders(<ItemCard item={item} withActions />);
    expect(screen.getByRole("button", { name: /edit/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /delete/i })).toBeInTheDocument();
  });
});
