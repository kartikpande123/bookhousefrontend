import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import AdminLogin from './components/AdminLogin';
import BookstoreAdminDashboard from './components/AdminDashboard';
import AdminCategory from './components/AdminCategory';
import UserDashboard from './components/UserDashboard';
import AddBookForm from './components/AdminAddBook';
import Navbooks from './components/Navbooks';
import CategoryBooks from './components/CategoryBooks';
import RecentBooks from './components/NewArrivals';
import BookDetails from './components/BookDetails';
import HelpSection from './components/HelpSection';
import HelpRequestsComponent from './components/Queries';
import Login from './components/Login';
import Signup from './components/Singup';
import Footer from './components/Footer';
import Wishlist from './components/Wishlist';
import Cart from './components/Cart';
import BulkOrder from './components/BulkOrder';
import AdminBulkOrder from './components/AdminBulkOrder';
import Checkout from './components/CheckOut';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<UserDashboard />} />
          <Route path="/admin" element={<AdminLogin />} />
          <Route path="admindashboard" element={<BookstoreAdminDashboard />} />
          <Route path="category" element={<AdminCategory />} />
          <Route path="/addbookform" element={<AddBookForm />} />
          {/* dynamic route */}
          <Route path="/books" element={<Navbooks />} />
           <Route path="/category/:categoryName" element={<CategoryBooks />} />
           <Route path="/book/:id" element={<BookDetails />} />
           <Route path="/newarrival" element={<RecentBooks />} />
           <Route path="/login" element={<Login />} />
           <Route path="/help" element={<HelpSection />} />
           <Route path="/queries" element={<HelpRequestsComponent />} />
           <Route path="/signup" element={<Signup />} />
           <Route path="/wishlist" element={<Wishlist />} />
           <Route path="/cart" element={<Cart />} />
           <Route path="/bulkorder" element={<BulkOrder />} />
           <Route path="/adminbulkorder" element={<AdminBulkOrder />} />
           <Route path="/checkout" element={<Checkout />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;