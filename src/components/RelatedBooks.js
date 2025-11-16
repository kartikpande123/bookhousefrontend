import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import API_BASE_URL from './ApiConfig';
import './RelatedBooks.css';

const RelatedBooks = ({ currentBook }) => {
  const navigate = useNavigate();
  const [relatedBooks, setRelatedBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [error, setError] = useState(null);

  const booksPerView = 5;

  useEffect(() => {
    if (currentBook) {
      fetchRelatedBooks();
    }
  }, [currentBook]);

  const fetchRelatedBooks = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch books by same category and author only (not publisher)
      const [categoryResponse, authorResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/api/books?category=${currentBook.category.category}&limit=20`),
        fetch(`${API_BASE_URL}/api/books?author=${encodeURIComponent(currentBook.author)}&limit=20`)
      ]);

      const [categoryData, authorData] = await Promise.all([
        categoryResponse.json(),
        authorResponse.json()
      ]);

      // Combine and deduplicate books
      const categoryBooks = categoryData.success ? categoryData.data : [];
      const authorBooks = authorData.success ? authorData.data : [];
      
      // Filter out current book and combine
      const allRelatedBooks = [...categoryBooks, ...authorBooks]
        .filter(book => book.id !== currentBook.id) // Filter out current book
        .filter((book, index, self) => 
          index === self.findIndex(b => b.id === book.id)
        ) // Remove duplicates based on book ID
        .filter(book => {
          // Additional filter to ensure we only match by category and author
          // Exclude books that match only by publisher (if publisher field exists)
          const matchesCategory = book.category && book.category.category === currentBook.category.category;
          const matchesAuthor = book.author === currentBook.author;
          
          // Only include books that match by category OR author (not just publisher)
          return matchesCategory || matchesAuthor;
        });

      setRelatedBooks(allRelatedBooks);
    } catch (err) {
      console.error('Error fetching related books:', err);
      setError('Failed to load related books');
      setRelatedBooks([]);
    } finally {
      setLoading(false);
    }
  };

  const handleBookClick = (bookId) => {
    navigate(`/book/${bookId}`);
  };

  const handlePrevious = () => {
    setCurrentIndex(prev => 
      prev === 0 ? Math.max(0, relatedBooks.length - booksPerView) : prev - 1
    );
  };

  const handleNext = () => {
    setCurrentIndex(prev => 
      prev >= relatedBooks.length - booksPerView ? 0 : prev + 1
    );
  };

  const getVisibleBooks = () => {
    return relatedBooks.slice(currentIndex, currentIndex + booksPerView);
  };

  const canShowPrevious = currentIndex > 0;
  const canShowNext = currentIndex < relatedBooks.length - booksPerView;

  if (loading) {
    return (
      <div className="related-books-section">
        <h3 className="related-books-title">Related Books</h3>
        <div className="related-books-loading">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="loading-text">Loading related books...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="related-books-section">
        <h3 className="related-books-title">Related Books</h3>
        <div className="related-books-error">
          <p className="error-text">{error}</p>
        </div>
      </div>
    );
  }

  if (relatedBooks.length === 0) {
    return (
      <div className="related-books-section">
        <h3 className="related-books-title">Related Books</h3>
        <div className="no-related-books">
          <p className="no-books-text">No related books found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="related-books-section">
      <h3 className="related-books-title">Related Books</h3>
      <div className="related-books-container">
        {canShowPrevious && (
          <button 
            className="related-books-nav-btn prev"
            onClick={handlePrevious}
            aria-label="Previous books"
          >
            <ChevronLeft size={24} />
          </button>
        )}
        
        <div className="related-books-grid">
          {getVisibleBooks().map((book) => (
            <div 
              key={book.id} 
              className="related-book-card"
              onClick={() => handleBookClick(book.id)}
            >
              <div className="related-book-image-container">
                <img 
                  src={book.images?.[0]?.url || '/api/placeholder/200/300'} 
                  alt={book.bookName}
                  className="related-book-image"
                  onError={(e) => {
                    e.target.src = '/api/placeholder/200/300';
                  }}
                />
                {book.pricing.discountPercentage > 0 && (
                  <div className="related-book-discount-badge">
                    {book.pricing.discountPercentage}% OFF
                  </div>
                )}
              </div>
              
              <div className="related-book-info">
                <h6 className="related-book-title">
                  {book.bookName}
                </h6>
                <p className="related-book-author">
                  by {book.author}
                </p>
                <div className="related-book-pricing">
                  <span className="related-book-price">
                    ₹{book.pricing.discountPrice}
                  </span>
                  {book.pricing.discountPercentage > 0 && (
                    <span className="related-book-original-price">
                      ₹{book.pricing.mrp}
                    </span>
                  )}
                </div>
                <div className="related-book-category">
                  <span className="category-badge">
                    {book.category.category}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {canShowNext && (
          <button 
            className="related-books-nav-btn next"
            onClick={handleNext}
            aria-label="Next books"
          >
            <ChevronRight size={24} />
          </button>
        )}
      </div>
      
      {relatedBooks.length > booksPerView && (
        <div className="related-books-dots">
          {Array.from({ length: Math.ceil(relatedBooks.length / booksPerView) }).map((_, index) => (
            <button
              key={index}
              className={`dot ${Math.floor(currentIndex / booksPerView) === index ? 'active' : ''}`}
              onClick={() => setCurrentIndex(index * booksPerView)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default RelatedBooks;