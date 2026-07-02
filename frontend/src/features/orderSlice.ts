import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

export interface Order {
  _id: string;
  pickup: { address: string; lat?: number; lng?: number };
  drop: { address: string; lat?: number; lng?: number };
  packageType: string;
  status: string;
  price: number;
  distanceKm: number;
  etaMinutes: number;
  customer?: any;
  agent?: any;
  createdAt: string;
}

interface OrderState {
  orders: Order[];
  total: number;
  page: number;
  pages: number;
  loading: boolean;
  error: string | null;
}

const initialState: OrderState = {
  orders: [],
  total: 0,
  page: 1,
  pages: 1,
  loading: false,
  error: null,
};

export const createOrder = createAsyncThunk(
  'orders/create',
  async (payload: any, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/orders', payload);
      return data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to create order');
    }
  }
);

export const fetchMyOrders = createAsyncThunk(
  'orders/fetchMy',
  async (params: { status?: string; page?: number } = {}, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/orders/my', { params });
      return data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch orders');
    }
  }
);

export const fetchAgentOrders = createAsyncThunk(
  'orders/fetchAgent',
  async (params: { status?: string; page?: number } = {}, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/orders/agent', { params });
      return data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch orders');
    }
  }
);

export const fetchAllOrders = createAsyncThunk(
  'orders/fetchAll',
  async (params: { status?: string; search?: string; page?: number } = {}, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/orders', { params });
      return data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch orders');
    }
  }
);

export const updateOrderStatus = createAsyncThunk(
  'orders/updateStatus',
  async ({ id, status }: { id: string; status: string }, { rejectWithValue }) => {
    try {
      const { data } = await api.put(`/orders/${id}/status`, { status });
      return data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to update status');
    }
  }
);

export const respondToOrder = createAsyncThunk(
  'orders/respond',
  async ({ id, action }: { id: string; action: 'accept' | 'reject' }, { rejectWithValue }) => {
    try {
      const { data } = await api.put(`/orders/${id}/respond`, { action });
      return data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to respond');
    }
  }
);

export const assignOrder = createAsyncThunk(
  'orders/assign',
  async ({ id, agentId }: { id: string; agentId: string }, { rejectWithValue }) => {
    try {
      const { data } = await api.put(`/orders/${id}/assign`, { agentId });
      return data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to assign order');
    }
  }
);

const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    upsertOrderFromSocket: (state, action) => {
      const idx = state.orders.findIndex((o) => o._id === action.payload._id);
      if (idx >= 0) state.orders[idx] = action.payload;
      else state.orders.unshift(action.payload);
    },
  },
  extraReducers: (builder) => {
    const setLoading = (state: OrderState) => {
      state.loading = true;
      state.error = null;
    };
    const setError = (state: OrderState, action: any) => {
      state.loading = false;
      state.error = action.payload;
    };
    const setOrders = (state: OrderState, action: any) => {
      state.loading = false;
      state.orders = action.payload.orders;
      state.total = action.payload.total;
      state.page = action.payload.page;
      state.pages = action.payload.pages;
    };

    builder
      .addCase(fetchMyOrders.pending, setLoading)
      .addCase(fetchMyOrders.fulfilled, setOrders)
      .addCase(fetchMyOrders.rejected, setError)
      .addCase(fetchAgentOrders.pending, setLoading)
      .addCase(fetchAgentOrders.fulfilled, setOrders)
      .addCase(fetchAgentOrders.rejected, setError)
      .addCase(fetchAllOrders.pending, setLoading)
      .addCase(fetchAllOrders.fulfilled, setOrders)
      .addCase(fetchAllOrders.rejected, setError)
      .addCase(createOrder.fulfilled, (state, action) => {
        state.orders.unshift(action.payload);
      })
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        const idx = state.orders.findIndex((o) => o._id === action.payload._id);
        if (idx >= 0) state.orders[idx] = action.payload;
      })
      .addCase(respondToOrder.fulfilled, (state, action) => {
        const idx = state.orders.findIndex((o) => o._id === action.payload._id);
        if (idx >= 0) state.orders[idx] = action.payload;
      })
      .addCase(assignOrder.fulfilled, (state, action) => {
        const idx = state.orders.findIndex((o) => o._id === action.payload._id);
        if (idx >= 0) state.orders[idx] = action.payload;
      });
  },
});

export const { upsertOrderFromSocket } = orderSlice.actions;
export default orderSlice.reducer;
