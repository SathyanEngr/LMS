import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchEntities, createEntity, updateEntity, deleteEntity } from '../../services/api';

export interface Borrower {
  id: string;
  name: string;
  email: string;
  phone: string;
  username: string;
  password: string;
}

interface BorrowersState {
  items: Borrower[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  currentPage: number;
  totalPages: number;
}

const initialState: BorrowersState = {
  items: [],
  status: 'idle',
  error: null,
  currentPage: 1,
  totalPages: 1,
};

export const fetchBorrowers = createAsyncThunk(
  'borrowers/fetchBorrowers',
  async ({ page, limit }: { page: number; limit: number }) => {
    return await fetchEntities('borrowers', page, limit);
  }
);

export const addBorrower = createAsyncThunk(
  'borrowers/addBorrower',
  async (borrower: Omit<Borrower, 'id'>) => {
    return await createEntity('borrowers', borrower);
  }
);

export const updateBorrower = createAsyncThunk(
  'borrowers/updateBorrower',
  async ({ id, borrower }: { id: string; borrower: Partial<Borrower> }) => {
    return await updateEntity('borrowers', id, borrower);
  }
);

export const deleteBorrower = createAsyncThunk(
  'borrowers/deleteBorrower',
  async (id: string) => {
    await deleteEntity('borrowers', id);
    return id;
  }
);

const borrowersSlice = createSlice({
  name: 'borrowers',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchBorrowers.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchBorrowers.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload.items;
        state.totalPages = action.payload.totalPages;
      })
      .addCase(fetchBorrowers.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message || null;
      })
      .addCase(addBorrower.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })
      .addCase(updateBorrower.fulfilled, (state, action) => {
        const index = state.items.findIndex(borrower => borrower.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })
      .addCase(deleteBorrower.fulfilled, (state, action) => {
        state.items = state.items.filter(borrower => borrower.id !== action.payload);
      });
  },
});

export default borrowersSlice.reducer;