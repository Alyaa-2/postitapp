import { defineConfig } from "vitest/config";

export default defineConfig({
  // The components are .js files that contain JSX (as in create-react-app).
  // This tells Vitest to read JSX inside the .js files of src and Tests,
  // and to work without writing "import React" in every file.
  esbuild: {
    loader: "jsx",
    include: /(src|Tests)\/.*\.jsx?$/,
    exclude: [],
    jsx: "automatic",
  },
  test: {
    globals: true,
    environment: "jsdom",
    include: ["Tests/**/*.test.jsx"], // all test files are .jsx and are in the Tests folder
    setupFiles: ["./Tests/setup.js"], // adds the jest-dom matchers (toBeInTheDocument, ...)
  },
});
