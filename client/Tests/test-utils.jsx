// Helper used by the tests: renders a component with a Redux store and a router
import { render } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { configureStore } from "@reduxjs/toolkit";
import usersReducer from "../src/Features/UserSlice";
import itemsReducer from "../src/Features/ItemSlice";
import messagesReducer from "../src/Features/MessageSlice";

export const renderWithProviders = (ui) => {
  const store = configureStore({
    reducer: { users: usersReducer, items: itemsReducer, messages: messagesReducer },
  });
  return render(
    <Provider store={store}>
      <MemoryRouter>{ui}</MemoryRouter>
    </Provider>,
  );
};
