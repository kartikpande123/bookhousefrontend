import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Heart, Star, X } from 'lucide-react';
import Header from './Header';
import API_BASE_URL from './ApiConfig';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import "./CategoryBooks.css"
import Footer from './Footer';

export default function CategoryBooks() {
  const { categoryName } = useParams();
  const navigate = useNavigate();
  const [books, setBooks] = useState([]);
  const [allBooks, setAllBooks] = useState([]); // For global search
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [currentPage, setCurrentPage] = useState(1);
  const [booksPerPage] = useState(30);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [wishlist, setWishlist] = useState(new Set()); // Track wishlist items
  const [showLoginModal, setShowLoginModal] = useState(false);

  // Filter states (removed priceRange)
  const [filters, setFilters] = useState({
    subcategory: '',
    subCategory2: '',
    availability: '',
    author: '',
    binding: '',
    language: '',
    publisher: ''
  });

  // Dropdown states (removed priceRange)
  const [dropdownStates, setDropdownStates] = useState({
    subcategory: false,
    subCategory2: false,
    availability: false,
    author: false,
    binding: false,
    language: false,
    publisher: false
  });

  // Dynamic filter options based on available books (removed priceRanges)
  const [filterOptions, setFilterOptions] = useState({
    subcategories: [],
    subCategories2: [],
    availability: ['In Stock', 'Out of Stock', 'Pre-order'],
    authors: [],
    bindings: [],
    languages: [],
    publishers: []
  });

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

  // Calculate average rating from reviews (same logic as UserDashboard)
  const calculateBookRating = (reviews) => {
    if (!reviews || Object.keys(reviews).length === 0) {
      return { averageRating: 0, totalReviews: 0 };
    }

    const reviewsArray = Object.values(reviews);
    const totalReviews = reviewsArray.length;
    const totalRating = reviewsArray.reduce((sum, review) => sum + (review.rating || 0), 0);
    const averageRating = totalReviews > 0 ? Math.round((totalRating / totalReviews) * 10) / 10 : 0;

    return { averageRating, totalReviews };
  };

  // Navigate to book details page - ADDED FROM USERDASHBOARD
  const handleBookClick = (bookId) => {
    navigate(`/book/${bookId}`);
  };

  // Toggle wishlist with API call
  const toggleWishlist = async (bookId, bookName) => {
    if (!isUserLoggedIn()) {
      setShowLoginModal(true);
      return;
    }

    try {
      const userPhone = localStorage.getItem('userPhone');
      const isCurrentlyWishlisted = wishlist.has(bookId);

      if (isCurrentlyWishlisted) {
        // Remove from wishlist
        const response = await fetch(`${API_BASE_URL}/api/users/wishlist/remove`, {
          method: 'POST',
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
          setWishlist(prev => {
            const newWishlist = new Set(prev);
            newWishlist.delete(bookId);
            return newWishlist;
          });

          toast.success(`${data.message}: ${bookName}`, {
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
      } else {
        // Add to wishlist
        const response = await fetch(`${API_BASE_URL}/api/users/wishlist/add`, {
          method: 'POST',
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
          setWishlist(prev => {
            const newWishlist = new Set(prev);
            newWishlist.add(bookId);
            return newWishlist;
          });

          toast.success(`${data.message}: ${data.data.bookName}`, {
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
      console.error('Error updating wishlist:', error);
      toast.error('Failed to update wishlist. Please try again.', {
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
  };

  // Fetch user's wishlist
  const fetchUserWishlist = async () => {
    if (!isUserLoggedIn()) return;

    try {
      const userPhone = localStorage.getItem('userPhone');
      const response = await fetch(`${API_BASE_URL}/api/users/wishlist/${userPhone}`);
      const data = await response.json();

      if (data.success && data.data) {
        const wishlistIds = new Set(data.data.map(item => item.id));
        setWishlist(wishlistIds);
      }
    } catch (error) {
      console.error('Error fetching wishlist:', error);
    }
  };

  // Login Modal Component
  const LoginModal = () => {
    if (!showLoginModal) return null;

    const handleLoginRedirect = () => {
      setShowLoginModal(false);
      navigate('/login');
    };

    return (
      <div className="login-modal">
        <div className="login-modal-content">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h5 className="login-modal-header">Login Required</h5>
            <button
              onClick={() => setShowLoginModal(false)}
              className="login-modal-close-btn"
            >
              <X size={24} />
            </button>
          </div>
          <div className="login-modal-body">
            <p className="login-modal-text">
              You need to login to your account to add items to your wishlist.
            </p>
            <div className="d-flex flex-column gap-3 mt-4">
              <button
                onClick={handleLoginRedirect}
                className="btn btn-primary btn-lg login-modal-btn"
              >
                Go to Login
              </button>
              <button
                onClick={() => setShowLoginModal(false)}
                className="btn btn-outline-secondary login-modal-cancel-btn"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Render star rating (updated to use real rating calculation)
  const renderStarRating = (rating, totalReviews = 0) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    
    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={i} size={14} className="text-warning" fill="currentColor" />);
    }
    
    if (hasHalfStar) {
      stars.push(<Star key="half" size={14} className="text-warning" fill="currentColor" style={{ opacity: 0.5 }} />);
    }
    
    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<Star key={`empty-${i}`} size={14} className="text-muted" />);
    }
    
    return (
      <div className="d-flex align-items-center">
        <div className="d-flex align-items-center me-2">
          {stars}
        </div>
        <span className="text-muted small">
          {rating > 0 ? `(${rating}/5)` : '(0/5)'}
        </span>
        {totalReviews > 0 && (
          <span className="text-muted small ms-1">
            - {totalReviews} review{totalReviews !== 1 ? 's' : ''}
          </span>
        )}
      </div>
    );
  };

  useEffect(() => {
    fetchAllBooks();
    fetchUserWishlist();
  }, [categoryName]);

  useEffect(() => {
    if (allBooks.length > 0) {
      // Filter books by category for display
      const categoryBooks = allBooks.filter(book => 
        book.category && book.category.category === categoryName
      );
      setBooks(categoryBooks);
      generateFilterOptions(categoryBooks);
    }
  }, [allBooks, categoryName]);

  // Scroll event listener for scroll-to-top button
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.dropdown-container')) {
        setDropdownStates({
          subcategory: false,
          subCategory2: false,
          availability: false,
          author: false,
          binding: false,
          language: false,
          publisher: false
        });
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const fetchAllBooks = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/books`);
      const data = await response.json();
      
      if (data.success) {
        setAllBooks(data.data);
      } else {
        setError('Failed to fetch books');
      }
    } catch (err) {
      setError('Error fetching books: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const generateFilterOptions = (categoryBooks) => {
    const options = {
      subcategories: [...new Set(categoryBooks.map(book => book.category?.subCategory).filter(Boolean))],
      subCategories2: [...new Set(categoryBooks.map(book => book.category?.subCategory2).filter(Boolean))],
      availability: ['In Stock', 'Out of Stock', 'Pre-order'],
      authors: [...new Set(categoryBooks.map(book => book.author).filter(Boolean))],
      bindings: [...new Set(categoryBooks.map(book => book.binding).filter(Boolean))],
      languages: [...new Set(categoryBooks.map(book => book.language).filter(Boolean))],
      publishers: [...new Set(categoryBooks.map(book => book.publisher).filter(Boolean))]
    };

    setFilterOptions(options);
  };

  const toggleDropdown = (filterType) => {
    setDropdownStates(prev => ({
      ...prev,
      [filterType]: !prev[filterType]
    }));
  };

  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
    setCurrentPage(1); // Reset to first page when filter changes
    
    // Close dropdown after selection
    setDropdownStates(prev => ({
      ...prev,
      [filterType]: false
    }));
  };

  const clearFilters = () => {
    setFilters({
      subcategory: '',
      subCategory2: '',
      availability: '',
      author: '',
      binding: '',
      language: '',
      publisher: ''
    });
    setCurrentPage(1);
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  // Filter and sort books
  const filteredAndSortedBooks = React.useMemo(() => {
    let filtered = books;

    // Filter by search term - search in all books if search term exists
    if (searchTerm) {
      filtered = allBooks.filter(book => 
        book.bookName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.author?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.isbn?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply filters only to category books if no search term
    if (!searchTerm) {
      // Apply filters
      if (filters.subcategory) {
        filtered = filtered.filter(book => book.category?.subCategory === filters.subcategory);
      }

      if (filters.subCategory2) {
        filtered = filtered.filter(book => book.category?.subCategory2 === filters.subCategory2);
      }

      if (filters.author) {
        filtered = filtered.filter(book => book.author === filters.author);
      }

      if (filters.binding) {
        filtered = filtered.filter(book => book.binding === filters.binding);
      }

      if (filters.language) {
        filtered = filtered.filter(book => book.language === filters.language);
      }

      if (filters.publisher) {
        filtered = filtered.filter(book => book.publisher === filters.publisher);
      }

      if (filters.availability) {
        filtered = filtered.filter(book => {
          const inStock = book.quantity > 0;
          switch (filters.availability) {
            case 'In Stock':
              return inStock;
            case 'Out of Stock':
              return !inStock;
            case 'Pre-order':
              return book.status === 'pre-order';
            default:
              return true;
          }
        });
      }
    }

    // Sort books
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return (a.bookName || '').localeCompare(b.bookName || '');
        case 'price-low':
          return (a.pricing?.discountPrice || 0) - (b.pricing?.discountPrice || 0);
        case 'price-high':
          return (b.pricing?.discountPrice || 0) - (a.pricing?.discountPrice || 0);
        case 'discount':
          return (b.pricing?.discountPercentage || 0) - (a.pricing?.discountPercentage || 0);
        default:
          return 0;
      }
    });

    return filtered;
  }, [books, allBooks, searchTerm, sortBy, filters]);

  // Pagination
  const indexOfLastBook = currentPage * booksPerPage;
  const indexOfFirstBook = indexOfLastBook - booksPerPage;
  const currentBooks = filteredAndSortedBooks.slice(indexOfFirstBook, indexOfLastBook);
  const totalPages = Math.ceil(filteredAndSortedBooks.length / booksPerPage);

  const handleLoadMore = () => {
    setCurrentPage(prev => prev + 1);
  };

  const allBooksLoaded = indexOfLastBook >= filteredAndSortedBooks.length;

  const BookCard = ({ book }) => {
    // Calculate real rating from reviews (same as UserDashboard)
    const bookRating = calculateBookRating(book.reviews);
    const isWishlisted = wishlist.has(book.id);
    
    // Safe access to pricing with fallback values
    const pricing = book.pricing || {};
    const discountPrice = pricing.discountPrice || 0;
    const mrp = pricing.mrp || 0;
    const discountPercentage = pricing.discountPercentage || 0;
    
    return (
      <div className="col-lg-3 col-md-4 col-sm-6 mb-4">
        <div 
          className="card h-100 shadow-sm book-card"
          style={{ cursor: 'pointer' }}
          onClick={() => handleBookClick(book.id)}
        >
          <div className="position-relative book-image-container">
            <img 
              src={book.images?.[0]?.url || '/api/placeholder/300/400'} 
              className="card-img-top book-image"
              alt={book.bookName || 'Book'}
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
              className={`wishlist-btn ${isWishlisted ? 'active' : ''}`}
              onClick={(e) => {
                e.stopPropagation(); // Prevent card click when clicking wishlist
                toggleWishlist(book.id, book.bookName);
              }}
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            >
              <Heart 
                size={20} 
                fill={isWishlisted ? 'currentColor' : 'none'} 
                className={isWishlisted ? 'text-danger' : 'text-dark'} 
              />
            </button>
          </div>
          <div className="card-body d-flex flex-column">
            <h6 className="card-title text-truncate">{book.bookName || 'Unknown Title'}</h6>
            <p className="card-text text-muted small mb-2">{book.author || 'Unknown Author'}</p>
            
            {/* Rating Section - Updated to use real rating calculation */}
            <div className="mb-2">
              {renderStarRating(bookRating.averageRating, bookRating.totalReviews)}
            </div>
            
            <div className="mt-auto">
              <div className="d-flex align-items-center">
                <span className="h6 text-primary mb-0" style={{fontSize:"22px"}}>₹{discountPrice}</span>
                {discountPercentage > 0 && mrp > 0 && (
                  <span className="text-muted text-decoration-line-through ms-2 small" style={{fontSize:"20px"}}>
                    ₹{mrp}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const DropdownFilter = ({ title, options, filterKey, displayKey = null }) => (
    <div className="mb-3 dropdown-container">
      <div className="custom-dropdown">
        <button
          className={`dropdown-toggle-btn ${dropdownStates[filterKey] ? 'active' : ''}`}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleDropdown(filterKey);
          }}
        >
          <span className="dropdown-text">
            {filters[filterKey] 
              ? (displayKey ? filters[filterKey][displayKey] : filters[filterKey])
              : title
            }
          </span>
          <i className={`fas fa-chevron-${dropdownStates[filterKey] ? 'up' : 'down'} dropdown-icon`}></i>
        </button>
        {dropdownStates[filterKey] && (
          <div className="dropdown-menu-custom">
            <div 
              className="dropdown-item-custom"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleFilterChange(filterKey, '');
              }}
            >
              {title}
            </div>
            {options.map(option => (
              <div
                key={displayKey ? option[displayKey] : option}
                className="dropdown-item-custom"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleFilterChange(filterKey, option);
                }}
              >
                {displayKey ? option[displayKey] : option}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div>
        <Header />
        <div className="container mt-4">
          <div className="text-center">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-2">Loading books...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <Header />
        <div className="container mt-4">
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Header />
      {/* Toast Container */}
      <ToastContainer />
      
      <div className="container-fluid mt-4">
        <div className="row">
          {/* Sidebar Filters */}
          <div className="col-lg-3 col-md-4">
            <div className="card shadow-sm">
              <div className="card-header bg-primary text-white">
                <h5 className="mb-0">
                  <i className="fas fa-filter me-2"></i>Filters
                </h5>
              </div>
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <small className="text-muted">Refine your search</small>
                  <button 
                    className="btn btn-outline-secondary btn-sm"
                    onClick={clearFilters}
                  >
                    Clear All
                  </button>
                </div>

                {filterOptions.subcategories.length > 0 && (
                  <DropdownFilter 
                    title="Subcategories" 
                    options={filterOptions.subcategories} 
                    filterKey="subcategory" 
                  />
                )}

                {filterOptions.subCategories2.length > 0 && (
                  <DropdownFilter 
                    title="Sub-Categories" 
                    options={filterOptions.subCategories2} 
                    filterKey="subCategory2" 
                  />
                )}
                
                <DropdownFilter 
                  title="Availability" 
                  options={filterOptions.availability} 
                  filterKey="availability" 
                />
                
                {filterOptions.authors.length > 0 && (
                  <DropdownFilter 
                    title="Authors" 
                    options={filterOptions.authors} 
                    filterKey="author" 
                  />
                )}
                
                {filterOptions.bindings.length > 0 && (
                  <DropdownFilter 
                    title="Bindings" 
                    options={filterOptions.bindings} 
                    filterKey="binding" 
                  />
                )}
                
                {filterOptions.languages.length > 0 && (
                  <DropdownFilter 
                    title="Languages" 
                    options={filterOptions.languages} 
                    filterKey="language" 
                  />
                )}
                
                {filterOptions.publishers.length > 0 && (
                  <DropdownFilter 
                    title="Publishers" 
                    options={filterOptions.publishers} 
                    filterKey="publisher" 
                  />
                )}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="col-lg-9 col-md-8">
            {/* Enhanced Back Button */}
            <button 
              className="btn btn-outline-primary mb-3 mb-md-4"
              onClick={() => navigate('/')}
            >
              <i className="fas fa-arrow-left me-2"></i>Back to Dashboard
            </button>

            {/* Page Header */}
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h2 className="category-title">
                  {searchTerm ? `Search Results for "${searchTerm}"` : categoryName}
                </h2>
                <p className="text-muted mb-0">
                  Showing {currentBooks.length} of {filteredAndSortedBooks.length} books
                </p>
              </div>
            </div>

            {/* Search and Sort Bar */}
            <div className="card mb-4">
              <div className="card-body">
                <div className="row g-3">
                  <div className="col-lg-8 col-md-7">
                    <div className="input-group">
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Search books, authors, ISBN..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="col-lg-4 col-md-5">
                    <div className="d-flex gap-2">
                      <select
                        className="form-select"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                      >
                        <option value="name">Sort by Name</option>
                        <option value="price-low">Price: Low to High</option>
                        <option value="price-high">Price: High to Low</option>
                        <option value="discount">Highest Discount</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Books Grid */}
            {filteredAndSortedBooks.length === 0 ? (
              <div className="text-center py-5">
                <i className="fas fa-book fa-3x text-muted mb-3"></i>
                <h4>No books found</h4>
                <p className="text-muted">Try adjusting your search terms or filters</p>
              </div>
            ) : (
              <>
                <div className="row">
                  {currentBooks.map(book => (
                    <BookCard key={book.id} book={book} />
                  ))}
                </div>
                
                {/* Load More Button */}
                {!allBooksLoaded && (
                  <div className="text-center mt-4">
                    <button 
                      className="btn btn-outline-primary btn-lg"
                      onClick={handleLoadMore}
                    >
                      <i className="fas fa-chevron-down me-2"></i>
                      Load More ({filteredAndSortedBooks.length - indexOfLastBook} remaining)
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Scroll to Top Button */}
      {showScrollTop && (
        <button 
          className="btn scroll-to-top-btn"
          onClick={scrollToTop}
          aria-label="Scroll to top"
        >
          <i className="fas fa-arrow-up"></i>
        </button>
      )}

      {/* Login Modal */}
      <LoginModal />
      
      <Footer />
    </div>
  );
}