import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import * as ENV from "../config";

// Activity 7 - Post Message pattern, adapted for the "Contact me" feature.
// A message is saved when a user clicks "Contact me" on an item; the item's owner
// reads it on the "My Items" page. No real email is sent.

const initialState = {
  messages: [], // all messages that belong to the logged-in user (owner side)
  status: "idle", // idle | loading | succeeded | failed
  error: null,
};

const errMsg = (error, fallback) => error.response?.data?.error || fallback;

//----CREATE: save a new contact message about an item
export const saveMessage = createAsyncThunk(
  "messages/saveMessage",
  async (msgData, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${ENV.SERVER_URL}/saveMessage`, msgData);
      return response.data.message; //return the new message to Redux
    } catch (error) {
      return rejectWithValue(errMsg(error, "Could not send the message"));
    }
  },
);

//----READ: get every message sent to the logged-in user (for the "My Items" page)
export const getMyMessages = createAsyncThunk(
  "messages/getMyMessages",
  async (email, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${ENV.SERVER_URL}/getMyMessages`, {
        params: { email },
      });
      return response.data.messages;
    } catch (error) {
      return rejectWithValue(errMsg(error, "Could not load messages"));
    }
  },
);

//----READ: get all messages for one item (used on the item details page if you are the owner)
export const getMessagesForItem = createAsyncThunk(
  "messages/getMessagesForItem",
  async (itemId, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${ENV.SERVER_URL}/getMessages/${itemId}`);
      return response.data.messages;
    } catch (error) {
      return rejectWithValue(errMsg(error, "Could not load messages"));
    }
  },
);

const messageSlice = createSlice({
  name: "messages",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(saveMessage.pending, (state) => {
        state.status = "loading";
      })
      .addCase(saveMessage.fulfilled, (state, action) => {
        state.status = "succeeded";
        // add the new message at the beginning of the list (Activity 7 unshift pattern)
        state.messages.unshift(action.payload);
      })
      .addCase(saveMessage.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || action.error.message;
      })

      .addCase(getMyMessages.pending, (state) => {
        state.status = "loading";
      })
      .addCase(getMyMessages.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.messages = action.payload;
      })
      .addCase(getMyMessages.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || action.error.message;
      })

      .addCase(getMessagesForItem.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.messages = action.payload;
      });
  },
});

export default messageSlice.reducer;
