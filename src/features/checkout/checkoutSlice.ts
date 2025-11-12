import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { createEntity, updateEntity, fetchEntities, fetchEntityById, patchEntity } from '../../services/api';
import { Book } from '../books/booksSlice';
import { Borrower } from '../borrowers/borrowersSlice';

export interface Checkout {
  id: string;
  bookId: string;
  borrowerId: string;
  checkoutDate: string;
  dueDate: string;
  returnDate?: string;
  status: 'active' | 'returned' | 'overdue';
}

interface CheckoutState {
  checkouts: Checkout[];
  selectedBook: Book | null;
  selectedBorrower: Borrower | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: CheckoutState = {
  checkouts: [],
  selectedBook: null,
  selectedBorrower: null,
  status: 'idle',
  error: null,
};

export const createCheckout = createAsyncThunk(
  'checkout/createCheckout',
  async (checkoutData: Omit<Checkout, 'id' | 'status'>) => {
    const checkout = {
      ...checkoutData,
      status: 'active',
    };
    const created = await createEntity('checkouts', checkout);

    try {
      // Decrement the corresponding book's available count (best-effort)
      const bookId = created.bookId;
      if (bookId) {
        const book = await fetchEntityById('books', bookId);
        const currentAvailable = typeof book.available === 'number' ? book.available : 0;
  const newAvailable = Math.max(0, currentAvailable - 1);
  await patchEntity('books', bookId, { available: newAvailable });
      }
    } catch (e) {
      console.error('Failed to decrement book availability after checkout', e);
    }

    return created;
  }
);

export const returnBook = createAsyncThunk(
  'checkout/returnBook',
  async (checkoutId: string) => {
    const returnDate = new Date().toISOString();
    // Read the original checkout so we can find the bookId even if the update response
    // doesn't return all fields. Then update the checkout record and patch the book.
    const originalCheckout = await fetchEntityById('checkouts', checkoutId);

    const updatedCheckout = await updateEntity('checkouts', checkoutId, {
      returnDate,
      status: 'returned',
    });

    try {
      // Use bookId from the original checkout record (safer across different API shapes)
      const bookId = originalCheckout?.bookId || updatedCheckout?.bookId;
      if (bookId) {
        const book = await fetchEntityById('books', bookId);
        const currentAvailable = typeof book.available === 'number' ? book.available : 0;
        const newAvailable = currentAvailable + 1;
        await patchEntity('books', bookId, { available: newAvailable });
      }
    } catch (e) {
      // If updating the book fails, log but don't block the checkout return
      // (Backend should be authoritative and ideally adjust availability)
      console.error('Failed to update book availability after return', e);
    }

    return updatedCheckout;
  }
);

export const fetchCheckouts = createAsyncThunk(
  'checkout/fetchCheckouts',
  async ({ page, limit }: { page: number; limit: number }) => {
    return await fetchEntities('checkouts', page, limit);
  }
);

const checkoutSlice = createSlice({
  name: 'checkout',
  initialState,
  reducers: {
    selectBook: (state, action) => {
      state.selectedBook = action.payload;
    },
    selectBorrower: (state, action) => {
      state.selectedBorrower = action.payload;
    },
    clearSelection: (state) => {
      state.selectedBook = null;
      state.selectedBorrower = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createCheckout.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchCheckouts.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchCheckouts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        // action.payload is { items, totalPages }
        state.checkouts = Array.isArray(action.payload.items) ? action.payload.items : [];
      })
      .addCase(fetchCheckouts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message || null;
      })
      .addCase(createCheckout.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.checkouts.push(action.payload);
        state.selectedBook = null;
        state.selectedBorrower = null;
      })
      .addCase(createCheckout.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message || null;
      })
      .addCase(returnBook.fulfilled, (state, action) => {
        const index = state.checkouts.findIndex(
          checkout => checkout.id === action.payload.id
        );
        if (index !== -1) {
          state.checkouts[index] = action.payload;
        }
      });
  },
});

export const { selectBook, selectBorrower, clearSelection } = checkoutSlice.actions;
export default checkoutSlice.reducer;