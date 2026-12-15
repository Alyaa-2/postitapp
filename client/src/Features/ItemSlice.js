import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import * as ENV from "../config";

const initialState = {
  items: [],
  status: "idle", // idle | loading | succeeded | failed
  error: null,
};

const errMsg = (error, fallback) => error.response?.data?.error || fallback;

//----READ: thunk for getting all the documents in the collection items
export const getItems = createAsyncThunk(
  "items/getItems",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${ENV.SERVER_URL}/getItems`);
      return response.data.items;
    } catch (error) {
      return rejectWithValue(errMsg(error, "Could not load items"));
    }
  },
);

//----CREATE: thunk for saving a new item
export const saveItem = createAsyncThunk(
  "items/saveItem",
  async (itemData, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${ENV.SERVER_URL}/saveItem`, itemData);
      return response.data.item; //return the new item to Redux
    } catch (error) {
      return rejectWithValue(errMsg(error, "Could not save the item"));
    }
  },
);

//----UPDATE: thunk for updating an item (itemData = { id, ...fields })
export const updateItem = createAsyncThunk(
  "items/updateItem",
  async (itemData, { rejectWithValue }) => {
    try {
      const { id, ...fields } = itemData;
      const response = await axios.put(`${ENV.SERVER_URL}/updateItem/${id}`, fields);
      return response.data.item;
    } catch (error) {
      return rejectWithValue(errMsg(error, "Could not update the item"));
    }
  },
);

//----DELETE: thunk for deleting an item by its id
export const deleteItem = createAsyncThunk(
  "items/deleteItem",
  async (id, { rejectWithValue }) => {
    try {
      await axios.delete(`${ENV.SERVER_URL}/deleteItem/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(errMsg(error, "Could not delete the item"));
    }
  },
);

const itemSlice = createSlice({
  name: "items",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      //extraReducers for getting all the items
      .addCase(getItems.pending, (state) => {
        state.status = "loading";
      })
      .addCase(getItems.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(getItems.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || action.error.message;
      })

      //extraReducer for saving an item: add it at the beginning of the list
      .addCase(saveItem.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })

      //extraReducer for updating: replaced item with the same _id
      .addCase(updateItem.fulfilled, (state, action) => {
        const index = state.items.findIndex((i) => i._id === action.payload._id);
        if (index !== -1) state.items[index] = action.payload;
      })

      //extraReducer for deleting: keep every item except the deleted one
      .addCase(deleteItem.fulfilled, (state, action) => {
        state.items = state.items.filter((i) => i._id !== action.payload);
      });
  },
});

export default itemSlice.reducer;
