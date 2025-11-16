import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, ShoppingCart, Heart, Loader } from 'lucide-react';
import Header from './Header';
import Footer from './Footer';
import API_BASE_URL from './ApiConfig';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import 'bootstrap/dist/css/bootstrap.min.css';

export default function Wishlist() {
  const navigate = useNavigate();
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [removingItems, setRemovingItems] = useState(new Set());
  const [visibleItems, setVisibleItems] = useState(20); // Show 20 items initially (5 rows of 4)
  const [addingToCart, setAddingToCart] = useState(new Set());
  const [showMoreLoading, setShowMoreLoading] = useState(false);
  
  const ITEMS_PER_PAGE = 20; // 5 rows × 4 items per row

  // Check if user is logged in
  const isUserLoggedIn = () => {
    try {
      const userPhone = localStorage.getItem('userPhone');
      return userPhone && userPhone.length > 0;
    } catch (error) {
      console.error('Error checking login status:', error);
      return false;
    }
  };

  // Fetch wishlist using SSE
  const fetchWishlist = () => {
    if (!isUserLoggedIn()) {
      setError('Please login to view your wishlist');
      setLoading(false);
      return;
    }

    const userPhone = localStorage.getItem('userPhone');
    const eventSource = new EventSource(`${API_BASE_URL}/api/users?phone=${userPhone}`);

    eventSource.onmessage = (event) => {
      console.log('SSE message received:', event.data);
    };

    eventSource.addEventListener('user-found', (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.success && data.data.wishlist) {
          const wishlistArray = Object.values(data.data.wishlist);
          setWishlistItems(wishlistArray);
        } else {
          setWishlistItems([]);
        }
        setLoading(false);
        eventSource.close();
      } catch (err) {
        console.error('Error parsing SSE data:', err);
        setError('Error loading wishlist');
        setLoading(false);
        eventSource.close();
      }
    });

    eventSource.addEventListener('not-found', (event) => {
      try {
        const data = JSON.parse(event.data);
        setError(data.message || 'User not found');
        setLoading(false);
        eventSource.close();
      } catch (err) {
        console.error('Error parsing SSE error:', err);
        setError('Error loading wishlist');
        setLoading(false);
        eventSource.close();
      }
    });

    eventSource.addEventListener('error', (event) => {
      try {
        const data = JSON.parse(event.data);
        setError(data.message || 'Error loading wishlist');
        setLoading(false);
        eventSource.close();
      } catch (err) {
        console.error('SSE error:', err);
        setError('Error loading wishlist');
        setLoading(false);
        eventSource.close();
      }
    });

    eventSource.onerror = (error) => {
      console.error('SSE connection error:', error);
      setError('Connection error. Please try again.');
      setLoading(false);
      eventSource.close();
    };

    // Cleanup on component unmount
    return () => {
      eventSource.close();
    };
  };

  // Remove item from wishlist
  const removeFromWishlist = async (bookId, bookName) => {
    if (!isUserLoggedIn()) {
      toast.error('Please login to manage your wishlist');
      return;
    }

    setRemovingItems(prev => new Set(prev).add(bookId));

    try {
      const userPhone = localStorage.getItem('userPhone');
      const response = await fetch(`${API_BASE_URL}/api/users/wishlist/remove`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userPhone: userPhone,
          bookId: bookId
        })
      });

      const data = await response.json();

      if (data.success) {
        // Remove item from local state
        setWishlistItems(prev => prev.filter(item => item.bookId !== bookId));
        
        toast.success(`${bookName} removed from wishlist`, {
          position: 'top-right',
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          style: {
            borderRadius: '10px',
            fontWeight: '500'
          }
        });
      } else {
        toast.error(`Error: ${data.message}`, {
          position: 'top-right',
          autoClose: 4000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          style: {
            borderRadius: '10px',
            fontWeight: '500'
          }
        });
      }
    } catch (error) {
      console.error('Error removing from wishlist:', error);
      toast.error('Failed to remove item from wishlist', {
        position: 'top-right',
        autoClose: 4000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        style: {
          borderRadius: '10px',
          fontWeight: '500'
        }
      });
    } finally {
      setRemovingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(bookId);
        return newSet;
      });
    }
  };

  // Add to cart and remove from wishlist
  const addToCart = async (bookId, bookName) => {
    if (!isUserLoggedIn()) {
      toast.error('Please login to add items to cart');
      return;
    }

    setAddingToCart(prev => new Set(prev).add(bookId));

    try {
      const userPhone = localStorage.getItem('userPhone');
      
      // Add to cart
      const response = await fetch(`${API_BASE_URL}/api/users/cart/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userPhone: userPhone,
          bookId: bookId,
          quantity: 1
        })
      });

      const data = await response.json();

      if (data.success) {
        // If successfully added to cart, remove from wishlist
        try {
          const removeResponse = await fetch(`${API_BASE_URL}/api/users/wishlist/remove`, {
            method: 'DELETE',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              userPhone: userPhone,
              bookId: bookId
            })
          });

          const removeData = await removeResponse.json();

          if (removeData.success) {
            // Remove item from local state
            setWishlistItems(prev => prev.filter(item => item.bookId !== bookId));
            
            toast.success(`${bookName} added to cart and removed from wishlist`, {
              position: 'top-right',
              autoClose: 3000,
              hideProgressBar: false,
              closeOnClick: true,
              pauseOnHover: true,
              draggable: true,
              style: {
                borderRadius: '10px',
                fontWeight: '500'
              }
            });
          } else {
            // Book added to cart but failed to remove from wishlist
            toast.warning(`${bookName} added to cart, but failed to remove from wishlist`, {
              position: 'top-right',
              autoClose: 4000,
              hideProgressBar: false,
              closeOnClick: true,
              pauseOnHover: true,
              draggable: true,
              style: {
                borderRadius: '10px',
                fontWeight: '500'
              }
            });
          }
        } catch (removeError) {
          console.error('Error removing from wishlist after adding to cart:', removeError);
          toast.warning(`${bookName} added to cart, but failed to remove from wishlist`, {
            position: 'top-right',
            autoClose: 4000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            style: {
              borderRadius: '10px',
              fontWeight: '500'
            }
          });
        }
      } else {
        // Handle specific error cases
        if (response.status === 409) {
          toast.info(`${bookName} is already in your cart`, {
            position: 'top-right',
            autoClose: 3000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            style: {
              borderRadius: '10px',
              fontWeight: '500'
            }
          });
        } else {
          toast.error(`Error: ${data.message}`, {
            position: 'top-right',
            autoClose: 4000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            style: {
              borderRadius: '10px',
              fontWeight: '500'
            }
          });
        }
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      toast.error('Failed to add item to cart', {
        position: 'top-right',
        autoClose: 4000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        style: {
          borderRadius: '10px',
          fontWeight: '500'
        }
      });
    } finally {
      setAddingToCart(prev => {
        const newSet = new Set(prev);
        newSet.delete(bookId);
        return newSet;
      });
    }
  };

  // Navigate to book details
  const handleBookClick = (bookId) => {
    navigate(`/book/${bookId}`);
  };

  // Show more items
  const handleShowMore = () => {
    setShowMoreLoading(true);
    // Simulate loading delay for better UX
    setTimeout(() => {
      setVisibleItems(prev => prev + ITEMS_PER_PAGE);
      setShowMoreLoading(false);
    }, 500);
  };

  // Book Card Component
  const WishlistBookCard = ({ book }) => {
    const isRemoving = removingItems.has(book.bookId);
    const isAddingToCart = addingToCart.has(book.bookId);
    const pricing = book.pricing || {};
    const discountPrice = pricing.discountPrice || 0;
    const mrp = pricing.mrp || 0;
    const discountPercentage = pricing.discountPercentage || 0;
    
    return (
      <div className="col-lg-3 col-md-4 col-sm-6 mb-4">
        <div className="card h-100 shadow-sm wishlist-book-card">
          <div className="position-relative book-image-container">
            <img 
              src={book.images?.[0]?.url || '/api/placeholder/300/400'} 
              className="card-img-top book-image"
              alt={book.bookName || 'Book'}
              onClick={() => handleBookClick(book.bookId)}
              style={{ cursor: 'pointer' }}
              onError={(e) => {
                e.target.src = '/api/placeholder/300/400';
              }}
            />
            {discountPercentage > 0 && (
              <span className="badge bg-danger position-absolute top-0 start-0 m-2">
                {discountPercentage}% OFF
              </span>
            )}
            <button 
              className="remove-btn"
              onClick={() => removeFromWishlist(book.bookId, book.bookName)}
              disabled={isRemoving}
              aria-label="Remove from wishlist"
            >
              {isRemoving ? (
                <Loader size={16} className="text-muted animate-spin" />
              ) : (
                <X size={16} className="text-muted" />
              )}
            </button>
          </div>
          <div className="card-body d-flex flex-column">
            <h6 
              className="card-title text-truncate"
              onClick={() => handleBookClick(book.bookId)}
              style={{ cursor: 'pointer' }}
            >
              {book.bookName || 'Unknown Title'}
            </h6>
            <p className="card-text text-muted small mb-3">{book.author || 'Unknown Author'}</p>
            
            <div className="mt-auto">
              <div className="d-flex align-items-center mb-3">
                <span className="h6 text-primary mb-0" style={{fontSize:"20px"}}>₹{discountPrice}</span>
                {discountPercentage > 0 && mrp > 0 && (
                  <span className="text-muted text-decoration-line-through ms-2 small" style={{fontSize:"18px"}}>
                    ₹{mrp}
                  </span>
                )}
              </div>
              
              <button 
                className="btn btn-primary w-100 d-flex align-items-center justify-content-center"
                onClick={() => addToCart(book.bookId, book.bookName)}
                disabled={isAddingToCart}
              >
                {isAddingToCart ? (
                  <>
                    <Loader size={16} className="me-2 animate-spin" />
                    Adding...
                  </>
                ) : (
                  <>
                    <ShoppingCart size={16} className="me-2" />
                    Add to Cart
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  useEffect(() => {
    const cleanup = fetchWishlist();
    return cleanup;
  }, []);

  if (!isUserLoggedIn()) {
    return (
      <div>
        <Header />
        <ToastContainer />
        <div className="container mt-5">
          <div className="text-center py-5">
            <Heart size={64} className="text-muted mb-3" />
            <h4>Login Required</h4>
            <p className="text-muted mb-4">Please login to view your wishlist</p>
            <button 
              className="btn btn-primary"
              onClick={() => navigate('/login')}
            >
              Go to Login
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (loading) {
    return (
      <div>
        <Header />
        <ToastContainer />
        <div className="container mt-5">
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3">Loading your wishlist...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <Header />
        <ToastContainer />
        <div className="container mt-5">
          <div className="alert alert-danger" role="alert">
            <h5>Error</h5>
            <p>{error}</p>
            <button 
              className="btn btn-outline-danger"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // Get items to display
  const itemsToDisplay = wishlistItems.slice(0, visibleItems);
  const hasMoreItems = wishlistItems.length > visibleItems;

  return (
    <div>
      <Header />
      <ToastContainer />
      
      <div className="container mt-4">
        {/* Back Button */}
        <button 
          className="btn btn-outline-primary mb-3"
          onClick={() => navigate('/')}
        >
          <i className="fas fa-arrow-left me-2"></i>Back to Dashboard
        </button>

        {/* Page Header with Underline */}
        <div className="wishlist-header mb-4">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2 className="d-flex align-items-center mb-3">
                <Heart size={32} className="text-danger me-2" fill="currentColor" />
                My Wishlist
              </h2>
              <p className="text-muted mb-0">
                {wishlistItems.length} {wishlistItems.length === 1 ? 'item' : 'items'} in your wishlist
              </p>
            </div>
          </div>
          <div className="wishlist-underline"></div>
        </div>

        {/* Wishlist Items */}
        {wishlistItems.length === 0 ? (
          <div className="text-center py-5">
            <Heart size={64} className="text-muted mb-3" />
            <h4>Your wishlist is empty</h4>
            <p className="text-muted mb-4">Add books to your wishlist to see them here</p>
            <button 
              className="btn btn-primary"
              onClick={() => navigate('/')}
            >
              Browse Books
            </button>
          </div>
        ) : (
          <>
            <div className="books-container">
              <div className="row">
                {itemsToDisplay.map(book => (
                  <WishlistBookCard key={book.bookId} book={book} />
                ))}
              </div>
            </div>
            
            {/* Show More Button */}
            {hasMoreItems && (
              <div className="text-center mt-4 mb-5">
                <button 
                  className="btn btn-outline-primary px-4 py-2"
                  onClick={handleShowMore}
                  disabled={showMoreLoading}
                >
                  {showMoreLoading ? (
                    <>
                      <Loader size={16} className="me-2 animate-spin" />
                      Loading...
                    </>
                  ) : (
                    `Show More (${wishlistItems.length - visibleItems} remaining)`
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </div>
      
      <Footer />
      
      <style jsx>{`
        .wishlist-header {
          position: relative;
          padding-bottom: 20px;
        }
        
        .wishlist-underline {
          position: absolute;
          bottom: 0;
          left: 0;
          width: 100%;
          height: 2px;
          background: #000000;
          border-radius: 2px;
        }
        
        .books-container {
          border: 1px solid #e0e0e0;
          border-radius: 10px;
          padding: 30px;
          margin-bottom: 30px;
          background: #ffffff;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
          position: relative;
        }
        
        .wishlist-book-card {
          transition: transform 0.2s ease-in-out;
        }
        
        .wishlist-book-card:hover {
          transform: translateY(-5px);
        }
        
        .book-image-container {
          height: 250px;
          overflow: hidden;
          position: relative;
        }
        
        .book-image {
          width: 100%;
          height: 100%;
          object-fit: contain;
          object-position: center;
          transition: transform 0.3s ease;
        }
        
        .book-image:hover {
          transform: scale(1.05);
        }
        
        .remove-btn {
          position: absolute;
          top: 8px;
          right: 8px;
          background: rgba(255, 255, 255, 0.9);
          border: none;
          border-radius: 50%;
          width: 35px;
          height: 35px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }
        
        .remove-btn:hover {
          background: rgba(255, 255, 255, 1);
          transform: scale(1.1);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }
        
        .remove-btn:disabled {
          cursor: not-allowed;
          opacity: 0.6;
        }
        
        .card {
          border-radius: 10px;
          border: 2px solid #dee2e6;
          transition: all 0.3s ease;
        }
        
        .card:hover {
          border-color: #007bff;
          box-shadow: 0 8px 25px rgba(0, 123, 255, 0.15);
        }
        
        .btn {
          border-radius: 6px;
        }
        
        .animate-spin {
          animation: spin 1s linear infinite;
        }
        
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        @media (max-width: 768px) {
          .remove-btn {
            width: 30px;
            height: 30px;
          }
          
          .books-container {
            padding: 20px;
            margin-bottom: 20px;
          }
          
          .wishlist-header {
            padding-bottom: 15px;
          }
        }
      `}</style>
    </div>
  );
}