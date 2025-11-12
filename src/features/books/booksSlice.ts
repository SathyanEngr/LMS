import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchEntities, createEntity, updateEntity, deleteEntity } from '../../services/api';

export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  quantity: number;
  available: number;
}

interface BooksState {
  items: Book[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  currentPage: number;
  totalPages: number;
}

const initialState: BooksState = {
  items: [],
  status: 'idle',
  error: null,
  currentPage: 1,
  totalPages: 1,
};

export const fetchBooks = createAsyncThunk(
  'books/fetchBooks',
  async ({ page, limit }: { page: number; limit: number }) => {
    return await fetchEntities('books', page, limit);
  }
);

export const addBook = createAsyncThunk(
  'books/addBook',
  async (book: Omit<Book, 'id'>) => {
    return await createEntity('books', book);
  }
);

export const updateBook = createAsyncThunk(
  'books/updateBook',
  async ({ id, book }: { id: string; book: Partial<Book> }) => {
    return await updateEntity('books', id, book);
  }
);

export const deleteBook = createAsyncThunk(
  'books/deleteBook',
  async (id: string) => {
    await deleteEntity('books', id);
    return id;
  }
);

const booksSlice = createSlice({
  name: 'books',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchBooks.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchBooks.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload.items;
        state.totalPages = action.payload.totalPages;
      })
      .addCase(fetchBooks.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message || null;
      })
      .addCase(addBook.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })
      .addCase(updateBook.fulfilled, (state, action) => {
        const index = state.items.findIndex(book => book.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })
      .addCase(deleteBook.fulfilled, (state, action) => {
        state.items = state.items.filter(book => book.id !== action.payload);
      });
  },
});

export default booksSlice.reducer;