import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from './app/store';
import BorrowedBooks from './components/borrowers/BorrowedBooks';
import ReturnBooks from './components/checkout/ReturnBooks';
import Login from './components/auth/Login';
import Dashboard from './components/dashboard/Dashboard';
import BooksManagement from './components/books/BooksManagement';
import BorrowersManagement from './components/borrowers/BorrowersManagement';
import CheckoutWizard from './components/checkout/CheckoutWizard';
import Navbar from './components/common/Navbar';

const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
};

function App() {
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);

  return (
    <Router basename={process.env.PUBLIC_URL}>
      <div className="min-h-screen bg-gray-100">
        {isAuthenticated && <Navbar />}
        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/"
              element={
                <PrivateRoute>
                  <Dashboard />
                </PrivateRoute>
              }
            />
            {user?.role === 'admin' && (
              <>
                <Route
                  path="/books"
                  element={
                    <PrivateRoute>
                      <BooksManagement />
                    </PrivateRoute>
                  }
                />
                <Route
                  path="/borrowers"
                  element={
                    <PrivateRoute>
                      <BorrowersManagement />
                    </PrivateRoute>
                  }
                />
              </>
            )}
            <Route
              path="/checkout"
              element={
                <PrivateRoute>
                  <CheckoutWizard />
                </PrivateRoute>
              }
            />
            <Route
              path="/borrowed"
              element={
                <PrivateRoute>
                  <BorrowedBooks />
                </PrivateRoute>
              }
            />
            <Route
              path="/returns"
              element={
                <PrivateRoute>
                  <ReturnBooks />
                </PrivateRoute>
              }
            />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;