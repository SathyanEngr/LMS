import React, { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { fetchBooks } from '../../features/books/booksSlice';
import { fetchCheckouts } from '../../features/checkout/checkoutSlice';
import { fetchEntityById } from '../../services/api';
import { fetchBorrowers } from '../../features/borrowers/borrowersSlice';
import { createCheckout, selectBook, selectBorrower } from '../../features/checkout/checkoutSlice';

const steps = [
  { name: 'Select Book', description: 'Choose a book to checkout' },
  { name: 'Select Borrower', description: 'Choose a borrower' },
  { name: 'Confirm', description: 'Review and confirm checkout' },
];

const CheckoutWizard = () => {
  const dispatch = useAppDispatch();
  const [currentStep, setCurrentStep] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<{
    bookTitle: string;
    borrowerName: string;
    dueDate: string;
  } | null>(null);
  const { items: books = [] } = useAppSelector((state) => state.books);
  const { items: borrowers = [] } = useAppSelector((state) => state.borrowers);
  const { selectedBook, selectedBorrower } = useAppSelector((state) => state.checkout);
  const checkouts = useAppSelector((state) => state.checkout.checkouts || []);
  const { user } = useAppSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchBooks({ page: 1, limit: 100 }));
    dispatch(fetchBorrowers({ page: 1, limit: 100 }));
  }, [dispatch]);

  // If the logged-in user is a borrower, pre-select their borrower record so they don't need to pick themselves
  useEffect(() => {
    if (user?.role === 'borrower' && borrowers.length > 0) {
      const me = borrowers.find((b: any) => b.id === user.id);
      if (me) {
        dispatch(selectBorrower(me));
      }
    }
  }, [user, borrowers, dispatch]);

  const handleBookSelect = (book: any) => {
    dispatch(selectBook(book));
    // If the current user is a borrower, skip borrower selection step and go straight to confirmation
    if (user?.role === 'borrower') {
      setCurrentStep(2);
    } else {
      setCurrentStep(1);
    }
  };

  const handleBorrowerSelect = (borrower: any) => {
    dispatch(selectBorrower(borrower));
    setCurrentStep(2);
  };

  const handleConfirm = async () => {
    setError(null);
    if (!selectedBook || !selectedBorrower) {
      setError('Please select a book and a borrower');
      return;
    }

    // Prevent checking out if no available copies
    if (typeof selectedBook.available === 'number' && selectedBook.available <= 0) {
      setError('No available copies for this book');
      return;
    }

    // Prevent the same borrower from checking out the same book multiple times while they already have an active copy
    const borrowerHasActive = (checkouts || []).some(
      (c: any) => c.bookId === selectedBook.id && c.borrowerId === selectedBorrower.id && c.status === 'active'
    );
    if (borrowerHasActive) {
      setError('This borrower already has an active checkout for this book');
      return;
    }

    // Re-fetch the latest book record to avoid race conditions where another borrower checked out the last copy
    try {
      const latest = await fetchEntityById('books', selectedBook.id);
      const latestAvailable = typeof latest.available === 'number' ? latest.available : selectedBook.available;
      if (latestAvailable <= 0) {
        setError('No available copies for this book (just updated)');
        return;
      }

      // Capture summary values before the reducer clears selectedBook/selectedBorrower
      const bookTitle = selectedBook.title || 'Unknown';
      const borrowerName = selectedBorrower.name || selectedBorrower.username || 'Unknown';
      const dueDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();

      await dispatch(
        createCheckout({
          bookId: selectedBook.id,
          borrowerId: selectedBorrower.id,
          checkoutDate: new Date().toISOString(),
          dueDate,
        })
      ).unwrap();

      // store summary locally and mark completed so UI shows summary only and hides the checkout button
      setSummary({ bookTitle, borrowerName, dueDate });
      setCompleted(true);

      // Refresh books and checkouts to reflect the newly-created checkout and updated availability
      dispatch(fetchBooks({ page: 1, limit: 100 }));
      dispatch(fetchCheckouts({ page: 1, limit: 100 }));
    } catch (err: any) {
      console.error('Checkout failed', err);
      setError(err?.message || 'Checkout failed');
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {books
              .filter((book) => book.available > 0)
              .map((book) => (
                <div
                  key={book.id}
                  className="border p-4 rounded-lg cursor-pointer hover:bg-gray-50"
                  onClick={() => handleBookSelect(book)}
                >
                  <h3 className="font-semibold">{book.title}</h3>
                  <p className="text-gray-600">by {book.author}</p>
                  <p className="text-sm text-gray-500">{book.available} available</p>
                </div>
              ))}
          </div>
        );
      case 1:
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {borrowers.map((borrower) => (
              <div
                key={borrower.id}
                className="border p-4 rounded-lg cursor-pointer hover:bg-gray-50"
                onClick={() => handleBorrowerSelect(borrower)}
              >
                <h3 className="font-semibold">{borrower.name}</h3>
                <p className="text-gray-600">{borrower.email}</p>
              </div>
            ))}
          </div>
        );
      case 2:
        return (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="font-semibold mb-4">Checkout Summary</h3>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500">Book</p>
                  <p className="font-medium">{summary ? summary.bookTitle : selectedBook?.title}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Borrower</p>
                  <p className="font-medium">{summary ? summary.borrowerName : selectedBorrower?.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Due Date</p>
                  <p className="font-medium">
                    {summary ? new Date(summary.dueDate).toLocaleDateString() : new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toLocaleDateString()}
                  </p>
                </div>
              </div>
              {!completed && (
                <div className="mt-6">
                  <button
                    onClick={handleConfirm}
                    className="w-full bg-indigo-600 text-white py-2 px-4 rounded hover:bg-indigo-700"
                  >
                    Confirm Checkout
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-8">
      {/* Error / success alerts */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
          {error}
        </div>
      )}

      {completed && summary && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md">
          Checkout successful — {summary.bookTitle} checked out to {summary.borrowerName}.
        </div>
      )}
      {!completed && (
        <nav aria-label="Progress">
          <ol className="border border-gray-300 rounded-md divide-y divide-gray-300 md:flex md:divide-y-0">
            {steps.map((step, index) => (
              <li key={step.name} className="relative md:flex-1 md:flex">
                <div
                  className={`group flex items-center w-full ${
                    index <= currentStep ? 'hover:bg-gray-50' : ''
                  }`}
                >
                  <span className="px-6 py-4 flex items-center text-sm font-medium">
                    <span
                      className={`flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-full ${
                        index < currentStep
                          ? 'bg-indigo-600'
                          : index === currentStep
                          ? 'border-2 border-indigo-600'
                          : 'border-2 border-gray-300'
                      }`}
                    >
                      {index < currentStep ? (
                        <span className="text-white">{index + 1}</span>
                      ) : (
                        <span
                          className={
                            index === currentStep ? 'text-indigo-600' : 'text-gray-500'
                          }
                        >
                          {index + 1}
                        </span>
                      )}
                    </span>
                    <span className="ml-4 text-sm font-medium text-gray-900">{step.name}</span>
                  </span>
                </div>
              </li>
            ))}
          </ol>
        </nav>
  )}

      <div className="mt-8">{renderStepContent()}</div>
    </div>
  );
};

export default CheckoutWizard;