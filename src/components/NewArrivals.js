import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Star, X } from 'lucide-react';
import Header from './Header'; // Add Header import
import API_BASE_URL from './ApiConfig';
import Footer from './Footer';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function RecentBooks() {
  const navigate = useNavigate();
  const [books, setBooks] = useState([]);
  const [allBooks, setAllBooks] = useState([]); // For global search
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [booksPerPage] = useState(30);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [wishlist, setWishlist] = useState(new Set()); // Track wishlist items
  const [showLoginModal, setShowLoginModal] = useState(false);

  // Filter states
  const [filters, setFilters] = useState({
    availability: '',
    author: '',
    binding: '',
    language: '',
    publisher: ''
  });

  // Dropdown states
  const [dropdownStates, setDropdownStates] = useState({
    availability: false,
    author: false,
    binding: false,
    language: false,
    publisher: false
  });

  // Dynamic filter options based on available books
  const [filterOptions, setFilterOptions] = useState({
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

  // Toggle wishlist with API call (same as CategoryBooks)
  const toggleWishlist = async (bookId, bookName, event) => {
    event.stopPropagation(); // Prevent card click navigation
    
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
      <div 
        className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
        style={{
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          zIndex: 1050
        }}
      >
        <div 
          className="bg-white rounded shadow-lg p-4"
          style={{
            maxWidth: '400px',
            width: '90%',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}
        >
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h5 className="mb-0">Login Required</h5>
            <button
              onClick={() => setShowLoginModal(false)}
              className="btn-close"
              aria-label="Close"
            >
              <X size={24} />
            </button>
          </div>
          <div>
            <p className="text-muted">
              You need to login to your account to add items to your wishlist.
            </p>
            <div className="d-flex flex-column gap-3 mt-4">
              <button
                onClick={handleLoginRedirect}
                className="btn btn-primary btn-lg"
              >
                Go to Login
              </button>
              <button
                onClick={() => setShowLoginModal(false)}
                className="btn btn-outline-secondary"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Navigate to book details page (same as UserDashboard)
  const handleBookClick = (bookId) => {
    navigate(`/book/${bookId}`);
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
    fetchBooks();
    fetchUserWishlist();
  }, []);

  useEffect(() => {
    if (allBooks.length > 0) {
      // Get the 30 most recent books based on creation date or ID
      const recentBooks = allBooks
        .sort((a, b) => {
          // Sort by createdAt if available, otherwise by ID (assuming higher ID = newer)
          if (a.createdAt && b.createdAt) {
            return new Date(b.createdAt) - new Date(a.createdAt);
          }
          return b.id - a.id;
        })
        .slice(0, 30);
      
      setBooks(recentBooks);
      generateFilterOptions(recentBooks);
    }
  }, [allBooks]);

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

  // Updated fetchBooks function to use real API
  const fetchBooks = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/books`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.success) {
        setAllBooks(data.data);
      } else {
        setError('Failed to fetch books');
      }
    } catch (err) {
      setError('Error fetching books: ' + err.message);
      console.error('API Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const generateFilterOptions = (filteredBooks) => {
    const options = {
      availability: ['In Stock', 'Out of Stock', 'Pre-order'],
      authors: [...new Set(filteredBooks.map(book => book.author).filter(Boolean))],
      bindings: [...new Set(filteredBooks.map(book => book.binding).filter(Boolean))],
      languages: [...new Set(filteredBooks.map(book => book.language).filter(Boolean))],
      publishers: [...new Set(filteredBooks.map(book => book.publisher).filter(Boolean))]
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
        book.bookName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.isbn.toLowerCase().includes(searchTerm.toLowerCase())
      ).slice(0, 30); // Still limit to 30 even for search results
    }

    // Apply filters only if no search term
    if (!searchTerm) {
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
        case 'newest':
          if (a.createdAt && b.createdAt) {
            return new Date(b.createdAt) - new Date(a.createdAt);
          }
          return b.id - a.id;
        case 'name':
          return a.bookName.localeCompare(b.bookName);
        case 'price-low':
          return a.pricing.discountPrice - b.pricing.discountPrice;
        case 'price-high':
          return b.pricing.discountPrice - a.pricing.discountPrice;
        case 'discount':
          return b.pricing.discountPercentage - a.pricing.discountPercentage;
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
    // Calculate real rating from reviews
    const bookRating = calculateBookRating(book.reviews);
    const isWishlisted = wishlist.has(book.id);
    
    return (
      <div className="col-lg-3 col-md-4 col-sm-6 mb-4">
        <div 
          className="card h-100 shadow-sm" 
          style={{
            transition: 'transform 0.2s ease-in-out',
            cursor: 'pointer'
          }}
          onClick={() => handleBookClick(book.id)} // Add click handler for navigation
          onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
        >
          <div className="position-relative" style={{
            height: '250px',
            overflow: 'hidden'
          }}>
            <img 
              src={book.images?.[0]?.url || '/api/placeholder/200/280'} 
              className="card-img-top"
              alt={book.bookName}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                objectPosition: 'center',
                transition: 'transform 0.3s ease'
              }}
              onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
              onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
              onError={(e) => {
                e.target.src = '/api/placeholder/200/280';
              }}
            />
            {book.pricing.discountPercentage > 0 && (
              <span className="badge bg-danger position-absolute top-0 start-0 m-2">
                {book.pricing.discountPercentage}% OFF
              </span>
            )}
            <span className="badge bg-success position-absolute top-0 end-0 m-2">
              NEW
            </span>
            <button 
              className={`btn position-absolute ${isWishlisted ? 'btn-danger' : 'btn-light'}`}
              style={{
                top: '8px',
                right: '8px',
                borderRadius: '50%',
                width: '40px',
                height: '40px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginTop: '30px',
                transition: 'all 0.3s ease',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
              }}
              onClick={(e) => toggleWishlist(book.id, book.bookName, e)} // Pass event and bookName
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              onMouseEnter={(e) => {
                e.target.style.transform = 'scale(1.1)';
                e.target.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'scale(1)';
                e.target.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.1)';
              }}
            >
              <Heart 
                size={20} 
                fill={isWishlisted ? 'currentColor' : 'none'} 
                className={isWishlisted ? 'text-white' : 'text-dark'} 
              />
            </button>
          </div>
          <div className="card-body d-flex flex-column">
            <h6 className="card-title text-truncate">{book.bookName}</h6>
            <p className="card-text text-muted small mb-2">{book.author}</p>
            
            {/* Rating Section - Updated to use real rating calculation */}
            <div className="mb-2">
              {renderStarRating(bookRating.averageRating, bookRating.totalReviews)}
            </div>
            
            <div className="mt-auto">
              <div className="d-flex align-items-center">
                <span className="text-primary mb-0" style={{ fontSize: '24px', fontWeight: '600' }}>
                  ₹{book.pricing.discountPrice}
                </span>
                {book.pricing.discountPercentage > 0 && (
                  <span className="text-muted text-decoration-line-through ms-2" style={{ fontSize: '22px' }}>
                    ₹{book.pricing.mrp}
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
      <div className="position-relative">
        <button
          className={`btn btn-outline-secondary w-100 d-flex justify-content-between align-items-center ${dropdownStates[filterKey] ? 'active' : ''}`}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleDropdown(filterKey);
          }}
          style={{
            padding: '8px 12px',
            border: '2px solid #e9ecef',
            borderRadius: '6px',
            background: dropdownStates[filterKey] ? '#e3f2fd' : 'white',
            color: dropdownStates[filterKey] ? '#007bff' : '#495057',
            transition: 'all 0.3s ease',
            textAlign: 'left'
          }}
        >
          <span style={{
            fontSize: '13px',
            fontWeight: '500',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            maxWidth: '85%'
          }}>
            {filters[filterKey] 
              ? (displayKey ? filters[filterKey][displayKey] : filters[filterKey])
              : `${title}`
            }
          </span>
          <i className={`fas fa-chevron-${dropdownStates[filterKey] ? 'up' : 'down'}`} 
             style={{
               fontSize: '11px',
               color: dropdownStates[filterKey] ? '#007bff' : '#6c757d',
               transition: 'transform 0.3s ease'
             }}
          ></i>
        </button>
        {dropdownStates[filterKey] && (
          <div className="position-absolute w-100 bg-white border rounded shadow-lg"
               style={{
                 top: '100%',
                 left: '0',
                 right: '0',
                 zIndex: 1000,
                 maxHeight: '180px',
                 overflowY: 'auto',
                 border: '2px solid #e9ecef',
                 borderRadius: '6px',
                 boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)'
               }}>
            <div 
              className="p-2 border-bottom"
              style={{
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                fontSize: '13px'
              }}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleFilterChange(filterKey, '');
              }}
              onMouseEnter={(e) => {
                e.target.style.background = '#f8f9fa';
                e.target.style.color = '#007bff';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'white';
                e.target.style.color = 'inherit';
              }}
            >
              {title}
            </div>
            {options.map(option => (
              <div
                key={displayKey ? option[displayKey] : option}
                className="p-2 border-bottom"
                style={{
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  fontSize: '13px'
                }}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleFilterChange(filterKey, option);
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = '#f8f9fa';
                  e.target.style.color = '#007bff';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = 'white';
                  e.target.style.color = 'inherit';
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
            <p className="mt-2">Loading recent books...</p>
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
            <button 
              className="btn btn-outline-danger ms-3"
              onClick={fetchBooks}
            >
              Try Again
            </button>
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
                <h2 style={{ color: '#2c3e50', fontWeight: '600' }}>
                  <i className="fas fa-star me-2 text-warning"></i>
                  {searchTerm ? `Search Results for "${searchTerm}"` : 'Recently Added Books'}
                </h2>
                <p className="text-muted mb-0">
                  Showing {currentBooks.length} of {filteredAndSortedBooks.length} recently added books
                </p>
              </div>
            </div>

            {/* Search and Sort Bar */}
            <div className="card mb-4">
              <div className="card-body">
           <div className="row g-3">
                  {/* Search Input */}
                  <div className="col-md-6">
                    <div className="input-group">
                      <span className="input-group-text">
                      </span>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Search books, authors, ISBN..."
                        value={searchTerm}
                        onChange={(e) => {
                          setSearchTerm(e.target.value);
                          setCurrentPage(1);
                        }}
                      />
                      {searchTerm && (
                        <button
                          className="btn btn-outline-secondary"
                          type="button"
                          onClick={() => {
                            setSearchTerm('');
                            setCurrentPage(1);
                          }}
                        >
                          <i className="fas fa-times"></i>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Sort Dropdown */}
                  <div className="col-md-6">
                    <div className="input-group">
                      <label className="input-group-text">
                        <i className="fas fa-sort me-2"></i>Sort by
                      </label>
                      <select
                        className="form-select"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                      >
                        <option value="newest">Newest First</option>
                        <option value="name">Name (A-Z)</option>
                        <option value="price-low">Price: Low to High</option>
                        <option value="price-high">Price: High to Low</option>
                        <option value="discount">Highest Discount</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Active Filters Display */}
            {(Object.values(filters).some(filter => filter) || searchTerm) && (
              <div className="card mb-4">
                <div className="card-body">
                  <h6 className="card-title">Active Filters:</h6>
                  <div className="d-flex flex-wrap gap-2">
                    {searchTerm && (
                      <span className="badge bg-info">
                        Search: "{searchTerm}"
                        <button
                          className="btn btn-sm ms-1"
                          onClick={() => {
                            setSearchTerm('');
                            setCurrentPage(1);
                          }}
                          style={{ 
                            background: 'none', 
                            border: 'none', 
                            color: 'white',
                            fontSize: '12px'
                          }}
                        >
                          ×
                        </button>
                      </span>
                    )}
                    {Object.entries(filters).map(([key, value]) => 
                      value && (
                        <span key={key} className="badge bg-secondary">
                          {key}: {value}
                          <button
                            className="btn btn-sm ms-1"
                            onClick={() => handleFilterChange(key, '')}
                            style={{ 
                              background: 'none', 
                              border: 'none', 
                              color: 'white',
                              fontSize: '12px'
                            }}
                          >
                            ×
                          </button>
                        </span>
                      )
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Books Grid */}
            {currentBooks.length > 0 ? (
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
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                          Loading...
                        </>
                      ) : (
                        <>
                          <i className="fas fa-plus me-2"></i>
                          Load More Books
                        </>
                      )}
                    </button>
                  </div>
                )}

                {/* Pagination Info */}
                <div className="text-center mt-4">
                  <p className="text-muted">
                    Showing {indexOfFirstBook + 1} - {Math.min(indexOfLastBook, filteredAndSortedBooks.length)} of {filteredAndSortedBooks.length} books
                  </p>
                </div>
              </>
            ) : (
              <div className="text-center py-5">
                <i className="fas fa-search fa-3x text-muted mb-3"></i>
                <h4 className="text-muted">No books found</h4>
                <p className="text-muted">
                  {searchTerm 
                    ? `No books match your search "${searchTerm}". Try different keywords.`
                    : 'No books match your current filters. Try adjusting your search criteria.'
                  }
                </p>
                <button 
                  className="btn btn-outline-primary"
                  onClick={() => {
                    setSearchTerm('');
                    clearFilters();
                  }}
                >
                  Clear Search & Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Scroll to Top Button */}
      {showScrollTop && (
        <button
          className="btn btn-primary position-fixed"
          style={{
            bottom: '20px',
            right: '20px',
            borderRadius: '50%',
            width: '50px',
            height: '50px',
            zIndex: 1000,
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
          }}
          onClick={scrollToTop}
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