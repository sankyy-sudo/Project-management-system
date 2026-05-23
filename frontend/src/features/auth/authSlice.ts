import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "@/services/api";

type User = { id: string; name: string; email: string; role: string };

type AuthState = {
  user: User | null;
  loading: boolean;
};

const initialState: AuthState = { user: null, loading: false };

export const loginUser = createAsyncThunk("auth/login", async (payload: { email: string; password: string }) => {
  const { data } = await api.post("/auth/login", payload);
  localStorage.setItem("accessToken", data.data.accessToken);
  localStorage.setItem("refreshToken", data.data.refreshToken);
  return data.data.user as User;
});

export const loadMe = createAsyncThunk("auth/me", async () => {
  const { data } = await api.get("/auth/me");
  return data.data as User;
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      localStorage.clear();
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(loginUser.rejected, (state) => {
        state.loading = false;
      })
      .addCase(loadMe.fulfilled, (state, action) => {
        state.user = action.payload;
      });
  }
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
