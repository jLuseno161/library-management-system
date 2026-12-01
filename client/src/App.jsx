// import { Routes, Route, Link } from 'react-router-dom';
// import HomePage from './pages/HomePage.jsx';
// import BookDetail from './pages/BookDetail.jsx';

// export default function App() {
//   return (
//     <>
//       <header className="site-header">
//         <Link to="/">Library Catalog</Link>
//       </header>
//       <main className="container">
//         <Routes>
//           <Route path="/" element={<HomePage />} />
//           <Route path="/books/:id" element={<BookDetail />} />
//         </Routes>
//       </main>
//     </>
//   );
// }

import { Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { ReadingListProvider } from './context/ReadingListContext.jsx';
import AdminRoute from './components/AdminRoute.jsx';
import AdminBorrowRequestsPage from './pages/AdminBorrowRequestsPage.jsx';
import AdminBookingsPage from './pages/AdminBookingsPage.jsx';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import HomePage from './pages/HomePage.jsx';
import BookDetail from './pages/BookDetail.jsx';
import ReadingListPage from './pages/ReadingListPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import SpaceBookingPage from './pages/SpaceBookingPage.jsx';

export default function App() {
  return (
    <AuthProvider>
      <ReadingListProvider>
        <Navbar />
        <main className="container">
          <Routes>
            <Route path="/admin/borrow-requests" element={<AdminRoute><AdminBorrowRequestsPage /></AdminRoute>} />
<Route path="/admin/bookings" element={<AdminRoute><AdminBookingsPage /></AdminRoute>} />
            <Route path="/" element={<HomePage />} />
            <Route path="/books/:id" element={<BookDetail />} />
            <Route path="/reading-list" element={<ReadingListPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/book-space"
              element={
                <ProtectedRoute>
                  <SpaceBookingPage />
                </ProtectedRoute>
              }
            />
          </Routes>
        </main>
      </ReadingListProvider>
    </AuthProvider>
  );
}