import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import Developers from "../src/Components/Developers";

describe("Developers", () => {
  //Test Case 1: the page has its main heading and the roles of the team
  it("should render the heading and the roles of the team", () => {
    render(<Developers />);
    const heading = screen.getByRole("heading", { level: 1 });
    expect(heading).toHaveTextContent(/meet the team/i);
    expect(screen.getByText("Frontend Developer")).toBeInTheDocument();
    expect(screen.getByText("Backend Developer")).toBeInTheDocument();
  });

  //Test Case 2: the assignment requires the references to be on this page
  it("should list the references", () => {
    render(<Developers />);
    expect(screen.getByRole("heading", { name: /references/i })).toBeInTheDocument();
    expect(screen.queryByText(/pro mern stack/i)).toBeInTheDocument();
  });
});
