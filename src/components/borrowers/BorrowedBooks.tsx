import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { fetchCheckouts } from '../../features/checkout/checkoutSlice';
import { fetchBooks } from '../../features/books/booksSlice';
import { fetchBorrowers } from '../../features/borrowers/borrowersSlice';

const BorrowedBooks = () => {
  const dispatch = useAppDispatch();
  const { checkouts, status } = useAppSelector((state) => state.checkout);
  const { items: books = [] } = useAppSelector((state) => state.books);
  const { items: borrowers = [] } = useAppSelector((state) => state.borrowers);
  const { user } = useAppSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchCheckouts({ page: 1, limit: 100 }));
    dispatch(fetchBooks({ page: 1, limit: 100 }));
    dispatch(fetchBorrowers({ page: 1, limit: 100 }));
  }, [dispatch]);

  const list = (checkouts || []).map((co: any) => {
    const book = books.find((b: any) => b.id === co.bookId);
    const borrower = borrowers.find((b: any) => b.id === co.borrowerId);
    return {
      ...co,
      bookTitle: book?.title || 'Unknown',
      borrowerName: borrower?.name || borrower?.username || 'Unknown',
    };
  });

  const visible = user?.role === 'admin' ? list : list.filter((l: any) => l.borrowerId === user?.id);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Borrowed Books</h1>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Current Checkouts</h2>
        <div className="overflow-x-auto">
          {visible.length === 0 ? (
            <div className="py-8 text-center text-gray-500">No checkouts found.</div>
          ) : (
            <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Book</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Borrower</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Checkout Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Due Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {visible.map((item: any) => (
                <tr key={item.id}>
                  <td className="px-6 py-4 whitespace-nowrap">{item.bookTitle}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{item.borrowerName}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{new Date(item.checkoutDate).toLocaleDateString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{new Date(item.dueDate).toLocaleDateString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{item.status}</td>
                </tr>
              ))}
            </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default BorrowedBooks;
