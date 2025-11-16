import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, BookOpen, Bookmark, PlusCircle, Star } from 'lucide-react';
import Header from './Header';
import API_BASE_URL from './ApiConfig';
import "./UserDashboard.css"
import Footer from './Footer';

export default function UserDashboard() {
  const navigate = useNavigate();
  const [books, setBooks] = useState([]);
  const [filteredBooks, setFilteredBooks] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // New state for chunked loading
  const [displayedCategories, setDisplayedCategories] = useState([]);
  const [loadingMoreCategories, setLoadingMoreCategories] = useState(false);
  const [hasMoreCategories, setHasMoreCategories] = useState(false);
  const [currentCategoryIndex, setCurrentCategoryIndex] = useState(0);

  // New state for dynamic books per category based on screen size
  const [booksPerCategory, setBooksPerCategory] = useState(4);

  const CATEGORIES_PER_CHUNK = 5;

  // Function to calculate books per category based on screen size
  const calculateBooksPerCategory = useCallback(() => {
    const width = window.innerWidth;
    
    if (width >= 1400) {
      return 8; // Extra large screens - 2 rows of 4
    } else if (width >= 1200) {
      return 6; // Large screens - 2 rows of 3
    } else if (width >= 992) {
      return 6; // Medium screens - 2 rows of 3
    } else if (width >= 768) {
      return 4; // Small screens - 2 rows of 2
    } else {
      return 4; // Extra small screens - 4 single column items
    }
  }, []);

  // Update books per category on window resize
  useEffect(() => {
    const handleResize = () => {
      setBooksPerCategory(calculateBooksPerCategory());
    };

    // Set initial value
    setBooksPerCategory(calculateBooksPerCategory());

    // Add event listener
    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => window.removeEventListener('resize', handleResize);
  }, [calculateBooksPerCategory]);

  // Calculate average rating from reviews (same logic as BookDetails)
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

  // Fetch books from API
  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/books`);
      const data = await response.json();

      if (data.success) {
        setBooks(data.data);
        setFilteredBooks(data.data);

        // Extract unique categories
        const uniqueCategories = [...new Set(data.data.map(book => book.category.category))];
        setCategories(uniqueCategories);

        // Initialize with first 5 categories
        initializeCategoryDisplay(uniqueCategories);
      } else {
        setError('Failed to fetch books');
      }
    } catch (err) {
      setError('Error fetching books: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const initializeCategoryDisplay = useCallback((allCategories) => {
    const initialCategories = allCategories.slice(0, CATEGORIES_PER_CHUNK);
    setDisplayedCategories(initialCategories);
    setCurrentCategoryIndex(CATEGORIES_PER_CHUNK);
    setHasMoreCategories(allCategories.length > CATEGORIES_PER_CHUNK);
  }, []);

  const loadMoreCategories = useCallback(() => {
    if (loadingMoreCategories || !hasMoreCategories) return;

    setLoadingMoreCategories(true);

    // Simulate slight delay for better UX (optional)
    setTimeout(() => {
      const nextChunk = categories.slice(currentCategoryIndex, currentCategoryIndex + CATEGORIES_PER_CHUNK);
      setDisplayedCategories(prev => [...prev, ...nextChunk]);
      setCurrentCategoryIndex(prev => prev + CATEGORIES_PER_CHUNK);
      setHasMoreCategories(currentCategoryIndex + CATEGORIES_PER_CHUNK < categories.length);
      setLoadingMoreCategories(false);
    }, 200);
  }, [categories, currentCategoryIndex, loadingMoreCategories, hasMoreCategories]);

  // Handle category selection change
  const handleCategoryChange = (e) => {
    const selectedValue = e.target.value;

    // If "New Arrival" is selected, navigate to /newarrival
    if (selectedValue === 'new-arrival') {
      navigate('/newarrival');
      return;
    }

    // Otherwise, update the selected category normally
    setSelectedCategory(selectedValue);
  };

  // Filter books based on search and category
  useEffect(() => {
    let filtered = books;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(book =>
        book.bookName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.isbn.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(book => book.category.category === selectedCategory);
    }

    setFilteredBooks(filtered);
  }, [searchTerm, selectedCategory, books]);

  // Group books by category (only for displayed categories when not filtering)
  const groupedBooks = React.useMemo(() => {
    // If searching, show all matching books regardless of category display limit
    if (searchTerm) {
      return filteredBooks.reduce((acc, book) => {
        const category = book.category.category;
        if (!acc[category]) {
          acc[category] = [];
        }
        acc[category].push(book);
        return acc;
      }, {});
    }

    // If not searching, use the chunked category display
    const categoriesToShow = selectedCategory === 'all' ? displayedCategories : categories;

    return filteredBooks.reduce((acc, book) => {
      const category = book.category.category;

      // Only include categories that should be displayed
      if (selectedCategory === 'all' && !categoriesToShow.includes(category)) {
        return acc;
      }

      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(book);
      return acc;
    }, {});
  }, [filteredBooks, displayedCategories, selectedCategory, categories, searchTerm]);

  // Split displayed categories into chunks for rendering
  const getCategoryChunks = () => {
    const chunks = [];
    const categoryEntries = Object.entries(groupedBooks);

    for (let i = 0; i < categoryEntries.length; i += CATEGORIES_PER_CHUNK) {
      chunks.push(categoryEntries.slice(i, i + CATEGORIES_PER_CHUNK));
    }

    return chunks;
  };

  // Navigate to category page
  const handleViewAllClick = (categoryName) => {
    navigate(`/category/${encodeURIComponent(categoryName)}`);
  };

  // Navigate to book details page
  const handleBookClick = (bookId) => {
    navigate(`/book/${bookId}`);
  };

  // Star Rating Component (updated to use real rating calculation)
  const StarRating = ({ rating, totalReviews = 0 }) => {
    const roundedRating = Math.round(rating);
    
    return (
      <div className="user-star-rating">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={16}
            className={`user-star ${star <= roundedRating ? 'user-filled' : 'user-empty'}`}
            fill={star <= roundedRating ? '#ffc107' : 'none'}
            color={star <= roundedRating ? '#ffc107' : '#e4e5e9'}
          />
        ))}
        <span className="user-rating-text ms-1">
          {rating > 0 ? `(${rating}/5)` : '(0/5)'}
        </span>
        {totalReviews > 0 && (
          <span className="user-reviews-count ms-1">
            - {totalReviews} review{totalReviews !== 1 ? 's' : ''}
          </span>
        )}
      </div>
    );
  };

  const BookCard = ({ book }) => {
    // Calculate real rating from reviews
    const bookRating = calculateBookRating(book.reviews);

    return (
      <div className="user-book-card" onClick={() => handleBookClick(book.id)}>
        <div className="user-book-image">
          <img
            src={book.images?.[0]?.url || '/api/placeholder/200/280'}
            alt={book.bookName}
            onError={(e) => {
              e.target.src = '/api/placeholder/200/280';
            }}
          />
          {book.pricing.discountPercentage > 0 && (
            <div className="user-discount-badge">
              {book.pricing.discountPercentage}% OFF
            </div>
          )}
        </div>
        <div className="user-book-info">
          <h6 className="user-book-title">{book.bookName}</h6>
          <p className="user-book-author">{book.author}</p>
          <StarRating 
            rating={bookRating.averageRating} 
          />
          <div className="user-book-pricing">
            <span className="user-current-price">₹{book.pricing.discountPrice}</span>
            {book.pricing.discountPercentage > 0 && (
              <span className="user-original-price">₹{book.pricing.mrp}</span>
            )}
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div>
        <Header />
        <div className="container mt-5">
          <div className="text-center">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3">Loading books...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <Header />
        <div className="container mt-5">
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        </div>
      </div>
    );
  }

  const isSearching = searchTerm.trim() !== '';
  const searchResultsCount = filteredBooks.length;

  return (
    <div>
      <Header />
      {/* Search Section */}
      <div className="user-search-section">
        <div className="container">
          <div className="text-center mb-4">
            <h1 className="user-search-title">Discover Your Next Great Read</h1>
            <p className="user-search-subtitle">Search from thousands of books across multiple categories</p>
          </div>

          <div className="user-search-container">
            <div className="row g-3">
              <div className="col-md-8">
                <div className="position-relative">
                  <input
                    type="text"
                    className="form-control user-search-input"
                    placeholder="Search by book name, author, or ISBN number..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  <Search size={20} className="user-search-icon" />
                </div>
              </div>
              <div className="col-md-4">
                <select
                  className="form-select user-category-select"
                  value={selectedCategory}
                  onChange={handleCategoryChange}
                >
                  <option value="all">All Categories</option>
                  <option value="new-arrival">New Arrival</option>
                  {categories.map(category => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Search Results Summary */}
          {isSearching && (
            <div className="user-search-results-summary mt-3">
              <div className="alert alert-info d-flex align-items-center">
                <Search size={16} className="me-2" />
                <span>
                  {searchResultsCount > 0
                    ? `Found ${searchResultsCount} book${searchResultsCount !== 1 ? 's' : ''} matching "${searchTerm}"`
                    : `No books found matching "${searchTerm}"`
                  }
                </span>
                {searchResultsCount > 0 && (
                  <button
                    className="btn btn-sm btn-outline-secondary ms-auto"
                    onClick={() => setSearchTerm('')}
                  >
                    Clear Search
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Books Section */}
      <div className="container">
        {Object.keys(groupedBooks).length === 0 ? (
          <div className="user-no-books">
            <BookOpen size={48} className="mb-3 text-muted" />
            <h3>No books found</h3>
            <p>
              {isSearching
                ? `No books match your search "${searchTerm}". Try different keywords or browse all categories.`
                : 'Try adjusting your search criteria or browse all categories'
              }
            </p>
            {isSearching && (
              <button
                className="btn btn-primary mt-3"
                onClick={() => setSearchTerm('')}
              >
                Clear Search & Browse All
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Show search results differently than category browsing */}
            {isSearching ? (
              // Search Results View - Show all matching books grouped by category
              Object.entries(groupedBooks).map(([category, categoryBooks]) => (
                <div key={category} className="user-category-section">
                  <div className="user-category-header">
                    <h2 className="user-category-title">
                      <Bookmark size={24} className="me-2" />
                      {category}
                      <span className="badge bg-secondary ms-2">{categoryBooks.length}</span>
                    </h2>
                    <div className="user-category-actions">
                      <button
                        className="user-view-all-btn"
                        onClick={() => handleViewAllClick(category)}
                      >
                        View All in {category}
                      </button>
                    </div>
                  </div>

                  <div className="user-books-container">
                    <div className="user-books-grid">
                      {categoryBooks.map(book => (
                        <BookCard key={book.id} book={book} />
                      ))}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              // Category Browsing View - Show chunked categories
              selectedCategory === 'all' ? (
                // Render categories in chunks with load more buttons
                getCategoryChunks().map((chunk, chunkIndex) => (
                  <div key={`chunk-${chunkIndex}`}>
                    {chunk.map(([category, categoryBooks]) => {
                      // Show books based on dynamic booksPerCategory
                      const displayedBooks = categoryBooks.slice(0, booksPerCategory);

                      return (
                        <div key={category} className="user-category-section">
                          <div className="user-category-header">
                            <h2 className="user-category-title">
                              {category}
                            </h2>
                            <div className="user-category-actions">
                              <button
                                className="user-view-all-btn"
                                onClick={() => handleViewAllClick(category)}
                              >
                                View All
                              </button>
                            </div>
                          </div>

                          <div className="user-books-container">
                            <div className="user-books-grid">
                              {displayedBooks.map(book => (
                                <BookCard key={book.id} book={book} />
                              ))}
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {/* Load More Categories Button after every 5 categories */}
                    {chunkIndex === Math.floor(displayedCategories.length / CATEGORIES_PER_CHUNK) - 1 &&
                      (hasMoreCategories || loadingMoreCategories) && (
                        <div className="user-load-more-section text-center mt-5 mb-5">
                          <button
                            className="btn btn-outline-primary btn-lg user-load-more-btn"
                            onClick={loadMoreCategories}
                            disabled={loadingMoreCategories}
                          >
                            {loadingMoreCategories ? (
                              <>
                                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                Loading More Categories...
                              </>
                            ) : (
                              <>
                                <PlusCircle size={20} className="me-2" />
                                Load More Categories
                              </>
                            )}
                          </button>
                          <p className="text-muted mt-2">
                            Showing {displayedCategories.length} of {categories.length} categories
                          </p>
                        </div>
                      )}
                  </div>
                ))
              ) : (
                // Single category view (when filtered)
                Object.entries(groupedBooks).map(([category, categoryBooks]) => {
                  // Show books based on dynamic booksPerCategory
                  const displayedBooks = categoryBooks.slice(0, booksPerCategory);

                  return (
                    <div key={category} className="user-category-section">
                      <div className="user-category-header">
                        <h2 className="user-category-title">
                          <Bookmark size={24} className="me-2" />
                          {category}
                        </h2>
                        <div className="user-category-actions">
                          <button
                            className="user-view-all-btn"
                            onClick={() => handleViewAllClick(category)}
                          >
                            View All
                          </button>
                        </div>
                      </div>

                      <div className="user-books-container">
                        <div className="user-books-grid">
                          {displayedBooks.map(book => (
                            <BookCard key={book.id} book={book} />
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })
              )
            )}
          </>
        )}
      </div>
      <Footer />
    </div>
  );
}