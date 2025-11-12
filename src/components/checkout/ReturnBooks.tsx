import React, { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { fetchCheckouts, returnBook } from '../../features/checkout/checkoutSlice';
import { fetchBooks } from '../../features/books/booksSlice';
import { fetchBorrowers } from '../../features/borrowers/borrowersSlice';

const ReturnBooks = () => {
  const dispatch = useAppDispatch();
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const { checkouts = [], status } = useAppSelector((state) => state.checkout);
  const { items: books = [] } = useAppSelector((state) => state.books);
  const { items: borrowers = [] } = useAppSelector((state) => state.borrowers);
  const { user } = useAppSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchCheckouts({ page: 1, limit: 100 }));
    dispatch(fetchBooks({ page: 1, limit: 100 }));
    dispatch(fetchBorrowers({ page: 1, limit: 100 }));
  }, [dispatch]);

  const active = (checkouts || []).filter((c: any) => c.status === 'active');
  const visible = user?.role === 'admin' ? active : active.filter((c: any) => c.borrowerId === user?.id);

  const onReturn = async (id: string) => {
    setLoadingId(id);
    try {
      await dispatch(returnBook(id)).unwrap();
      // refresh lists
      dispatch(fetchCheckouts({ page: 1, limit: 100 }));
      dispatch(fetchBooks({ page: 1, limit: 100 }));
    } catch (err) {
      console.error('Return failed', err);
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Return Books</h1>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Active Checkouts</h2>
        {visible.length === 0 ? (
          <div className="py-8 text-center text-gray-500">No active checkouts to return.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Book</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Borrower</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Checkout Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Due Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {visible.map((item: any) => {
                  const book = books.find((b: any) => b.id === item.bookId);
                  const borrower = borrowers.find((b: any) => b.id === item.borrowerId);
                  return (
                    <tr key={item.id}>
                      <td className="px-6 py-4 whitespace-nowrap">{book?.title || 'Unknown'}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{borrower?.name || borrower?.username || 'Unknown'}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{new Date(item.checkoutDate).toLocaleDateString()}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{new Date(item.dueDate).toLocaleDateString()}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => onReturn(item.id)}
                          disabled={loadingId === item.id}
                          className={`px-3 py-1 rounded text-sm text-white ${loadingId === item.id ? 'bg-gray-400' : 'bg-indigo-600 hover:bg-indigo-700'}`}
                        >
                          {loadingId === item.id ? 'Returning...' : 'Return'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReturnBooks;
