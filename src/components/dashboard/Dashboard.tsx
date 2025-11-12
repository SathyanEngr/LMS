import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { useNavigate } from 'react-router-dom';
import { fetchBooks } from '../../features/books/booksSlice';
import { fetchBorrowers } from '../../features/borrowers/borrowersSlice';

const Dashboard = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAppSelector((state) => state.auth);
  const { items: books = [] } = useAppSelector((state) => state.books);
  const { items: borrowers = [] } = useAppSelector((state) => state.borrowers);

  useEffect(() => {
    dispatch(fetchBooks({ page: 1, limit: 5 }));
    if (user?.role === 'admin') {
      dispatch(fetchBorrowers({ page: 1, limit: 5 }));
    }
  }, [dispatch, user]);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Recent Books</h2>
          <ul className="space-y-2">
            {books.slice(0, 5).map((book) => (
              <li key={book.id} className="text-gray-700">
                {book.title} by {book.author}
              </li>
            ))}
          </ul>
        </div>

        {user?.role === 'admin' && (
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Recent Borrowers</h2>
            <ul className="space-y-2">
              {borrowers.slice(0, 5).map((borrower) => (
                <li key={borrower.id} className="text-gray-700">
                  {borrower.name}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="space-y-2">
            <button
              onClick={() => navigate('/checkout')}
              className="w-full bg-indigo-600 text-white py-2 px-4 rounded hover:bg-indigo-700"
            >
              New Checkout
            </button>
            {user?.role === 'admin' && (
              <>
                <button
                  onClick={() => navigate('/books')}
                  className="w-full bg-indigo-600 text-white py-2 px-4 rounded hover:bg-indigo-700 mt-2"
                >
                  Add Book
                </button>
                <button
                  onClick={() => navigate('/borrowers')}
                  className="w-full bg-indigo-600 text-white py-2 px-4 rounded hover:bg-indigo-700 mt-2"
                >
                  Add Borrower
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;