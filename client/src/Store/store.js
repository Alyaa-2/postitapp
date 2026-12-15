import { configureStore } from "@reduxjs/toolkit";
import usersReducer from "../Features/UserSlice"; //import the reducers
import itemsReducer from "../Features/ItemSlice";
import messagesReducer from "../Features/MessageSlice"; // Activity 7 - contact messages

import { persistStore, persistReducer } from "redux-persist";
import storage from "redux-persist/lib/storage"; // Uses localStorage by default
import { combineReducers } from "redux";

const persistConfig = {
  key: "lostfoundstore", // The key to identify the persisted state in storage
  storage, // The storage method (localStorage)
  whitelist: ["users"], // only the logged-in user is saved, items and messages are always loaded from the server
};

const rootReducer = combineReducers({
  users: usersReducer, // Manage users slice of the state
  items: itemsReducer, // Manage items slice of the state
  messages: messagesReducer, // Manage contact messages slice of the state
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

const store = configureStore({
  reducer: persistedReducer, // Use the persisted reducer in the store
  // redux-persist stores non-serializable actions, so the serializable check is turned off
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }),
});

const persistore = persistStore(store); // Create persistore for rehydration

export { store, persistore };
