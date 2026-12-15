import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import * as ENV from "../config";

const initialState = {
  user: {}, // the logged-in user (empty object when logged out)
  isLoading: false,
  isSuccess: false,
  isError: false,
  message: "",
};

// read the error message sent by the server (if any)
const errMsg = (error, fallback) => error.response?.data?.error || fallback;

//thunk for registering a new user
export const registerUser = createAsyncThunk(
  "users/registerUser",
  async (userData, { rejectWithValue }) => {
    try {
      //sends a POST request to the server along the request body object
      const response = await axios.post(`${ENV.SERVER_URL}/registerUser`, {
        name: userData.name,
        email: userData.email,
        password: userData.password,
      });
      return response.data.user; //return the response from the server as payload to the thunk
    } catch (error) {
      return rejectWithValue(errMsg(error, "Registration failed"));
    }
  },
);

//thunk for login
export const login = createAsyncThunk(
  "users/login",
  async (userData, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${ENV.SERVER_URL}/login`, {
        email: userData.email,
        password: userData.password,
      });
      return response.data.user;
    } catch (error) {
      return rejectWithValue(errMsg(error, "Invalid credentials"));
    }
  },
);

//thunk for logout
export const logout = createAsyncThunk("users/logout", async () => {
  try {
    await axios.post(`${ENV.SERVER_URL}/logout`);
  } catch (error) {
    // the user is logged out on the client anyway
  }
});

export const userSlice = createSlice({
  name: "users", //name of the state
  initialState, // initial value of the state
  reducers: {},
  extraReducers: (builder) => {
    //Asynchronous actions that update the state directly
    builder
      //------register----------
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })

      //----login--------
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.user = action.payload; //the user object returned from the server after authentication
        state.isLoading = false;
        state.isSuccess = true;
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })

      //-----logout
      .addCase(logout.fulfilled, (state) => {
        state.user = {};
        state.isLoading = false;
        state.isSuccess = false;
      });
  },
});

export default userSlice.reducer;
