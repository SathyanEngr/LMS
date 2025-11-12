import React, { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { fetchBorrowers, addBorrower, updateBorrower, deleteBorrower, Borrower } from '../../features/borrowers/borrowersSlice';
import { Formik, Form, Field } from 'formik';
import * as Yup from 'yup';

const borrowerSchema = Yup.object().shape({
  name: Yup.string().required('Name is required'),
  email: Yup.string().email('Invalid email').required('Email is required'),
  phone: Yup.string().required('Phone is required'),
  username: Yup.string().required('Username is required'),
  // Password is optional for edit; required on create via UI flow
  password: Yup.string(),
});

const BorrowersManagement = () => {
  const dispatch = useAppDispatch();
  const { items: borrowers = [], status } = useAppSelector((state) => state.borrowers);
  const checkouts = useAppSelector((state) => state.checkout.checkouts || []);
  const [editingBorrower, setEditingBorrower] = useState<Borrower | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    dispatch(fetchBorrowers({ page: currentPage, limit: itemsPerPage }));
  }, [dispatch, currentPage]);

  const handleSubmit = async (values: Omit<Borrower, 'id'>) => {
    setSubmitting(true);
    try {
      if (editingBorrower) {
        await dispatch(updateBorrower({ id: editingBorrower.id, borrower: values }));
      } else {
        await dispatch(addBorrower(values));
      }
      setEditingBorrower(null);
    } catch (err) {
      console.error('Error saving borrower', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Borrowers Management</h1>

      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">
          {editingBorrower ? 'Edit Borrower' : 'Add New Borrower'}
        </h2>
        <Formik
          initialValues={
            editingBorrower || {
              name: '',
              email: '',
              phone: '',
              username: '',
              password: '',
            }
          }
          enableReinitialize={true}
          validationSchema={borrowerSchema}
          onSubmit={handleSubmit}
        >
          {({ errors, touched }) => (
            <Form className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                  Name
                </label>
                <Field
                  name="name"
                  type="text"
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                />
                {errors.name && touched.name && (
                  <div className="text-red-500 text-sm mt-1">{errors.name}</div>
                )}
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  Email
                </label>
                <Field
                  name="email"
                  type="email"
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                />
                {errors.email && touched.email && (
                  <div className="text-red-500 text-sm mt-1">{errors.email}</div>
                )}
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                  Phone
                </label>
                <Field
                  name="phone"
                  type="text"
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                />
                {errors.phone && touched.phone && (
                  <div className="text-red-500 text-sm mt-1">{errors.phone}</div>
                )}
              </div>

              <div>
                <label htmlFor="username" className="block text-sm font-medium text-gray-700">
                  Username
                </label>
                <Field
                  name="username"
                  type="text"
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                />
                {errors.username && touched.username && (
                  <div className="text-red-500 text-sm mt-1">{errors.username}</div>
                )}
              </div>

              {!editingBorrower && (
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                    Password
                  </label>
                  <Field
                    name="password"
                    type="password"
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                  />
                  {errors.password && touched.password && (
                    <div className="text-red-500 text-sm mt-1">{errors.password}</div>
                  )}
                </div>
              )}

              <div className="flex justify-end space-x-3">
                {editingBorrower && (
                  <button
                    type="button"
                    onClick={() => setEditingBorrower(null)}
                    className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className={`px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${submitting ? 'bg-gray-400' : 'bg-indigo-600 hover:bg-indigo-700'}`}
                >
                  {submitting ? 'Saving...' : editingBorrower ? 'Update' : 'Add'} Borrower
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Borrowers List</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Phone
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Username
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {borrowers.map((borrower) => (
                <tr key={borrower.id}>
                  <td className="px-6 py-4 whitespace-nowrap">{borrower.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{borrower.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{borrower.phone}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{borrower.username}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-3">
                    <button
                      onClick={() => setEditingBorrower(borrower)}
                      className="text-indigo-600 hover:text-indigo-900"
                    >
                      Edit
                    </button>
                    {(() => {
                      const hasActive = (checkouts || []).some((c: any) => c.borrowerId === borrower.id && c.status === 'active');
                      return (
                        <button
                          onClick={() => {
                            if (hasActive) {
                              // simple client-side guard
                              alert('Cannot delete borrower with active checkouts');
                              return;
                            }
                            dispatch(deleteBorrower(borrower.id));
                          }}
                          disabled={hasActive}
                          className={`text-red-600 hover:text-red-900 ${hasActive ? 'opacity-50 cursor-not-allowed' : ''}`}
                          title={hasActive ? 'Borrower has active checkouts' : 'Delete borrower'}
                        >
                          Delete
                        </button>
                      );
                    })()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default BorrowersManagement;