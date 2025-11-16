import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, Edit, X, CheckCircle } from 'lucide-react';
import API_BASE_URL from './ApiConfig';

const BookReview = ({ bookId, bookName }) => {
  const navigate = useNavigate();
  const [reviews, setReviews] = useState([]);
  const [currentReviewPage, setCurrentReviewPage] = useState(1);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [wordCount, setWordCount] = useState(0);

  const reviewsPerPage = 3;
  const MAX_WORDS = 25;

  // Check if user is logged in
  const isUserLoggedIn = () => {
    try {
      const userData = localStorage.getItem('user');
      if (userData) {
        const user = JSON.parse(userData);
        return user && (user.phone || user.email);
      }
      // Fallback to old method
      const userPhone = localStorage.getItem('userPhone');
      return userPhone && userPhone.length > 0;
    } catch (error) {
      console.error('Error checking login status:', error);
      return false;
    }
  };

  // Get user information from localStorage
  const getUserInfo = () => {
    try {
      // Try to get user data from the new format first
      const userData = localStorage.getItem('user');
      if (userData) {
        const user = JSON.parse(userData);
        return {
          userId: user.userId || user.phone || user.email,
          userName: user.name || 'Anonymous User',
          userPhone: user.phone || '',
          userEmail: user.email || ''
        };
      }
      
      // Fallback to old method
      const userPhone = localStorage.getItem('userPhone');
      const userName = localStorage.getItem('userName') || 'Anonymous User';
      return { 
        userId: userPhone,
        userName, 
        userPhone,
        userEmail: ''
      };
    } catch (error) {
      console.error('Error getting user info:', error);
      return { 
        userId: null,
        userName: 'Anonymous User',
        userPhone: '',
        userEmail: ''
      };
    }
  };

  // Count words in text
  const countWords = (text) => {
    if (!text || text.trim() === '') return 0;
    return text.trim().split(/\s+/).length;
  };

  // Handle comment change with word limit
  const handleCommentChange = (e) => {
    const text = e.target.value;
    const words = countWords(text);
    
    if (words <= MAX_WORDS) {
      setNewReview({ ...newReview, comment: text });
      setWordCount(words);
    } else {
      // If exceeds word limit, trim to max words
      const trimmedText = text.trim().split(/\s+/).slice(0, MAX_WORDS).join(' ');
      setNewReview({ ...newReview, comment: trimmedText });
      setWordCount(MAX_WORDS);
    }
  };

  // Fetch reviews when component mounts or bookId changes
  useEffect(() => {
    if (bookId) {
      fetchReviews();
    }
  }, [bookId]);

  // Auto-hide success toast after 3 seconds
  useEffect(() => {
    if (showSuccessToast) {
      const timer = setTimeout(() => {
        setShowSuccessToast(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [showSuccessToast]);

  const fetchReviews = async () => {
    try {
      setReviewsLoading(true);
      // Fetch the entire book data instead of just reviews
      const response = await fetch(`${API_BASE_URL}/api/books/${bookId}`);
      const data = await response.json();

      if (data.success && data.data) {
        const bookData = data.data;

        // Extract reviews from book data
        if (bookData.reviews) {
          // Convert reviews object to array if it's an object
          const reviewsArray = Array.isArray(bookData.reviews)
            ? bookData.reviews
            : Object.keys(bookData.reviews).map(key => ({
              id: key,
              ...bookData.reviews[key]
            }));

          setReviews(reviewsArray);
        } else {
          setReviews([]);
        }
      } else {
        setReviews([]);
      }
    } catch (err) {
      console.error('Error fetching reviews:', err);
      setReviews([]);
    } finally {
      setReviewsLoading(false);
    }
  };

  const handleWriteReviewClick = () => {
    if (!isUserLoggedIn()) {
      setShowLoginModal(true);
      return;
    }
    setShowReviewForm(!showReviewForm);
    // Reset form when opening
    if (!showReviewForm) {
      setNewReview({ rating: 5, comment: '' });
      setWordCount(0);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();

    if (!isUserLoggedIn()) {
      setShowLoginModal(true);
      return;
    }

    if (!newReview.comment.trim()) {
      alert('Please write a review comment');
      return;
    }

    const words = countWords(newReview.comment);
    if (words > MAX_WORDS) {
      alert(`Review must be ${MAX_WORDS} words or less. Current: ${words} words`);
      return;
    }

    try {
      const userInfo = getUserInfo();

      const response = await fetch(`${API_BASE_URL}/api/books/${bookId}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...newReview,
          userName: userInfo.userName,
          userId: userInfo.userId,
          userPhone: userInfo.userPhone,
          userEmail: userInfo.userEmail,
          date: new Date().toISOString().split('T')[0]
        }),
      });

      if (response.ok) {
        fetchReviews(); // Refresh reviews from API
        setNewReview({ rating: 5, comment: '' });
        setWordCount(0);
        setShowReviewForm(false);
        setShowSuccessToast(true); // Show success toast
      } else {
        alert('Failed to submit review. Please try again.');
      }
    } catch (err) {
      console.error('Error submitting review:', err);
      alert('Error submitting review. Please try again.');
    }
  };

  const handleLoginRedirect = () => {
    setShowLoginModal(false);
    navigate('/login');
  };

  const StarRating = ({ rating, interactive = false, onRatingChange = null }) => {
    return (
      <div className="d-flex align-items-center star-rating">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={20}
            className={`star ${interactive ? 'interactive' : ''}`}
            fill={star <= rating ? '#ffc107' : 'none'}
            color={star <= rating ? '#ffc107' : '#e4e5e9'}
            onClick={interactive ? () => onRatingChange(star) : undefined}
          />
        ))}
        {!interactive && <span className="ms-2">({rating}/5)</span>}
      </div>
    );
  };

  const ReviewCard = ({ review }) => (
    <div className="card mb-3 review-card">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-start mb-2">
          <div>
            <h6 className="card-title mb-1 review-card-title">
              {review.userName}
            </h6>
            <StarRating rating={review.rating} />
          </div>
          <small className="text-muted">{review.date}</small>
        </div>
        <p className="card-text review-card-text">
          {review.comment}
        </p>
      </div>
    </div>
  );

  // Login Modal Component
  const LoginModal = () => {
    if (!showLoginModal) return null;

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
              You need to login to your account to write a review.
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

  // Success Toast Component
  const SuccessToast = () => {
    if (!showSuccessToast) return null;

    return (
      <div className="success-toast">
        <div className="success-toast-content">
          <div className="d-flex align-items-center">
            <CheckCircle size={24} className="text-success me-2" />
            <span className="success-toast-message">Your review has been submitted successfully!</span>
          </div>
        </div>
      </div>
    );
  };

  const totalReviewPages = Math.ceil(reviews.length / reviewsPerPage);
  const currentReviews = reviews.slice(
    (currentReviewPage - 1) * reviewsPerPage,
    currentReviewPage * reviewsPerPage
  );

  return (
    <div className="row mt-5">
      <div className="col-12">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h3 className="reviews-title">Reviews</h3>
          <button
            className="btn btn-outline-primary write-review-btn"
            onClick={handleWriteReviewClick}
          >
            <Edit size={16} className="me-2" />
            Write a Review
          </button>
        </div>

        {/* Review Form */}
        {showReviewForm && (
          <div className="card mb-4 review-form-card">
            <div className="card-body">
              <h5 className="review-form-title">
                Write Your Review
              </h5>
              <form onSubmit={handleSubmitReview}>
                <div className="mb-3">
                  <label className="form-label review-form-label">
                    Rating
                  </label>
                  <div>
                    <StarRating
                      rating={newReview.rating}
                      interactive={true}
                      onRatingChange={(rating) => setNewReview({ ...newReview, rating })}
                    />
                  </div>
                </div>
                <div className="mb-3">
                  <label className="form-label review-form-label">
                    Your Review
                  </label>
                  <textarea
                    className="form-control review-form-textarea"
                    rows="4"
                    value={newReview.comment}
                    onChange={handleCommentChange}
                    placeholder="Share your thoughts about this book..."
                    required
                  />
                  <div className="d-flex justify-content-between mt-1">
                    <small className={`text-muted ${wordCount > MAX_WORDS ? 'text-danger' : ''}`}>
                      {wordCount}/{MAX_WORDS} words
                    </small>
                    {wordCount >= MAX_WORDS && (
                      <small className="text-warning">
                        Maximum word limit reached
                      </small>
                    )}
                  </div>
                </div>
                <div className="d-flex gap-2">
                  <button
                    type="submit"
                    className="btn btn-primary review-submit-btn"
                    disabled={wordCount > MAX_WORDS}
                  >
                    Submit Review
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary review-cancel-btn"
                    onClick={() => setShowReviewForm(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Reviews Display */}
        {reviewsLoading ? (
          <div className="text-center">
            <div className="spinner-border" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        ) : (
          <div>
            {currentReviews.length > 0 ? (
              <>
                <div className="row">
                  {currentReviews.map((review) => (
                    <div key={review.id} className="col-md-4 mb-3">
                      <ReviewCard review={review} />
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {totalReviewPages > 1 && (
                  <div className="d-flex justify-content-center mt-4">
                    <nav>
                      <ul className="pagination">
                        {Array.from({ length: totalReviewPages }, (_, i) => (
                          <li key={i + 1} className={`page-item ${currentReviewPage === i + 1 ? 'active' : ''}`}>
                            <button
                              className={`page-link pagination-button ${currentReviewPage === i + 1 ? 'active' : ''}`}
                              onClick={() => setCurrentReviewPage(i + 1)}
                            >
                              {i + 1}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </nav>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-5">
                <p className="text-muted no-reviews-text">
                  No reviews yet. Be the first to review this book!
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Login Modal */}
      <LoginModal />

      {/* Success Toast */}
      <SuccessToast />

      <style jsx>{`
        .success-toast {
          position: fixed;
          bottom: 20px;
          right: 20px;
          z-index: 1000;
        }

        .success-toast-content {
          background-color: white;
          padding: 16px 24px;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          display: flex;
          align-items: center;
          animation: slideIn 0.3s ease-out;
        }

        .success-toast-message {
          font-size: 14px;
          font-weight: 500;
          color: #333;
        }

        .review-submit-btn:disabled {
          background-color: #6c757d;
          border-color: #6c757d;
          cursor: not-allowed;
        }

        @keyframes slideIn {
          from {
            transform: translateY(100%);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
};

export default BookReview;