import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Star, ShoppingCart, Heart, Share2, BookOpen, User, Package, ChevronLeft, ChevronRight, X, MessageCircle, ExternalLink, Check, Loader2 } from 'lucide-react';
import Header from './Header';
import RelatedBooks from './RelatedBooks';
import BookReview from './BookReview';
import API_BASE_URL from './ApiConfig';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import "./BookDetails.css"

export default function BookDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [showImageFullscreen, setShowImageFullscreen] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [bookRating, setBookRating] = useState({ averageRating: 0, totalReviews: 0 });

  // Loading states for buttons
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [isAddingToWishlist, setIsAddingToWishlist] = useState(false);
  const [isBuyingNow, setIsBuyingNow] = useState(false);
  const [cartButtonDisabled, setCartButtonDisabled] = useState(false);
  const [wishlistButtonDisabled, setWishlistButtonDisabled] = useState(false);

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

  // Get user info from localStorage
  const getUserInfoFromStorage = () => {
    try {
      const userPhone = localStorage.getItem('userPhone');
      const userName = localStorage.getItem('userName');
      const userEmail = localStorage.getItem('userEmail');

      if (userPhone) {
        return {
          name: userName || 'User',
          phone: userPhone,
          email: userEmail || ''
        };
      }
      return null;
    } catch (error) {
      console.error('Error getting user info from localStorage:', error);
      return null;
    }
  };

  // Calculate average rating from reviews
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

  // Fetch book details from API
  useEffect(() => {
    fetchBookDetails();
  }, [id]);

  const fetchBookDetails = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/books/${id}`);
      const data = await response.json();

      if (data.success) {
        setBook(data.data);
        // Calculate rating from reviews
        const rating = calculateBookRating(data.data.reviews);
        setBookRating(rating);
      } else {
        setError('Failed to fetch book details');
      }
    } catch (err) {
      setError('Error fetching book details: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  const handleAddToCart = async () => {
    if (!isUserLoggedIn()) {
      setShowLoginModal(true);
      return;
    }

    if (isAddingToCart || cartButtonDisabled) {
      return;
    }

    // Immediately set loading state for better UX
    setIsAddingToCart(true);

    try {
      const userPhone = localStorage.getItem('userPhone');

      const response = await fetch(`${API_BASE_URL}/api/users/cart/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userPhone: userPhone,
          bookId: id,
          quantity: quantity
        })
      });

      const data = await response.json();

      if (data.success) {
        // Show success toast and disable button temporarily
        toast.success(`${book?.bookName} added to cart successfully! (Quantity: ${quantity})`, {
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

        // Disable button temporarily after successful addition
        setCartButtonDisabled(true);
        setTimeout(() => {
          setCartButtonDisabled(false);
        }, 3000);
      } else {
        // Handle error cases - especially duplicates
        if (data.message && (
          data.message.toLowerCase().includes('already exists') ||
          data.message.toLowerCase().includes('already in cart') ||
          data.message.toLowerCase().includes('duplicate') ||
          data.message.toLowerCase().includes('item exists') ||
          data.message.toLowerCase().includes('already added')
        )) {
          toast.error(`${book?.bookName} is already in your cart!`, {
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
        } else {
          toast.error(`Failed to add to cart: ${data.message}`, {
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

        // Don't disable button on error - user can try again
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      toast.error('Failed to add book to cart. Please try again.', {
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
      // Always reset loading state
      setIsAddingToCart(false);
    }
  };

  const handleBuyNow = () => {
    if (!isUserLoggedIn()) {
      setShowLoginModal(true);
      return;
    }

    if (isBuyingNow) {
      return;
    }

    setIsBuyingNow(true);

    try {
      // Create a single checkout item object similar to cart items structure
      const singleBookItem = {
        bookId: book._id || id,
        bookName: book.bookName,
        author: book.author,
        images: book.images || [],
        category: book.category,
        isbn: book.isbn,
        pricing: book.pricing,
        quantity: quantity
      };

      // Calculate order summary for single item
      const totalMRP = (book.pricing?.mrp || 0) * quantity;
      const totalDiscountPrice = (book.pricing?.discountPrice || 0) * quantity;
      const totalDiscount = totalMRP - totalDiscountPrice;
      const discountPercentage = totalMRP > 0 ? Math.round((totalDiscount / totalMRP) * 100) : 0;

      const orderSummary = {
        totalItems: quantity,
        totalMRP: totalMRP,
        totalDiscount: totalDiscount,
        totalDiscountPrice: totalDiscountPrice,
        deliveryCharges: 0, // Always free
        finalTotal: totalDiscountPrice,
        discountPercentage: discountPercentage,
        selectedCount: 1
      };

      // Navigate to checkout with single item data
      navigate('/checkout', {
        state: {
          selectedCartItems: [singleBookItem],
          orderSummary: orderSummary,
          selectedItems: [book._id || id], // Fallback for compatibility
          fromBuyNow: true // Flag to indicate this is from buy now
        }
      });

      toast.info('Redirecting to checkout...', {
        position: 'top-right',
        autoClose: 2000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        style: {
          borderRadius: '10px',
          fontWeight: '500'
        }
      });

    } catch (error) {
      console.error('Error processing buy now:', error);
      toast.error('Failed to process buy now. Please try again.', {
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
      setIsBuyingNow(false);
    }
  };

  const handleWishlist = async () => {
    if (!isUserLoggedIn()) {
      setShowLoginModal(true);
      return;
    }

    if (isAddingToWishlist || wishlistButtonDisabled) {
      return;
    }

    setIsAddingToWishlist(true);

    try {
      const userPhone = localStorage.getItem('userPhone');

      const response = await fetch(`${API_BASE_URL}/api/users/wishlist/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userPhone: userPhone,
          bookId: id
        })
      });

      const data = await response.json();

      if (data.success) {
        // Disable button temporarily after successful addition
        setWishlistButtonDisabled(true);
        setTimeout(() => {
          setWishlistButtonDisabled(false);
        }, 3000);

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
        // Handle specific error cases
        if (data.message && data.message.toLowerCase().includes('already exists') ||
          data.message && data.message.toLowerCase().includes('already in wishlist')) {
          toast.error(`This book is already in your wishlist!`, {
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
      console.error('Error adding to wishlist:', error);
      toast.error('Failed to add book to wishlist. Please try again.', {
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
      setIsAddingToWishlist(false);
    }
  };

  const handleImageClick = (index) => {
    setSelectedImageIndex(index);
    setShowImageFullscreen(true);
  };

  const handleShare = (platform) => {
    const currentUrl = window.location.href;
    const title = `Check out this book: ${book?.bookName}`;
    const description = `${book?.bookName} by ${book?.author} - ₹${book?.pricing?.discountPrice}`;

    let shareUrl = '';

    switch (platform) {
      case 'whatsapp':
        shareUrl = `https://wa.me/?text=${encodeURIComponent(title + '\n' + currentUrl)}`;
        break;
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}`;
        break;
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(currentUrl)}`;
        break;
      case 'instagram':
        // Instagram doesn't support direct sharing via URL, copy to clipboard instead
        navigator.clipboard.writeText(currentUrl);
        toast.success('Link copied to clipboard! You can now share it on Instagram.', {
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
        return;
      default:
        return;
    }

    window.open(shareUrl, '_blank');
    setShowShareModal(false);
  };

  const handleLoginRedirect = () => {
    setShowLoginModal(false);
    navigate('/login');
  };

  const StarRating = ({ rating, totalReviews = 0, interactive = false, onRatingChange = null }) => {
    const roundedRating = Math.round(rating);

    return (
      <div className="d-flex align-items-center star-rating">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={20}
            className={`star ${interactive ? 'interactive' : ''}`}
            fill={star <= roundedRating ? '#ffc107' : 'none'}
            color={star <= roundedRating ? '#ffc107' : '#e4e5e9'}
            onClick={interactive ? () => onRatingChange(star) : undefined}
          />
        ))}
        <span className="ms-2 rating-text">
          {rating > 0 ? `(${rating}/5)` : '(0/5)'}
        </span>
        {totalReviews > 0 && (
          <span className="ms-1 text-muted">
            - {totalReviews} review{totalReviews !== 1 ? 's' : ''}
          </span>
        )}
      </div>
    );
  };

  // Update rating when reviews change (this will be called from BookReview component)
  const updateBookRating = (newReviews) => {
    const rating = calculateBookRating(newReviews);
    setBookRating(rating);
  };

  const truncateText = (text, lines = 4) => {
    if (!text) return '';
    const words = text.split(' ');
    const wordsPerLine = 15;
    const maxWords = lines * wordsPerLine;

    if (words.length <= maxWords) return text;
    return words.slice(0, maxWords).join(' ') + '...';
  };

  const ImageGallery = ({ images }) => {
    if (!images || images.length === 0) {
      return (
        <div className="text-center">
          <img
            src="/api/placeholder/400/500"
            alt="No image available"
            className="img-fluid book-image-container"
            onClick={() => handleImageClick(0)}
          />
        </div>
      );
    }

    if (images.length === 1) {
      return (
        <div className="text-center">
          <img
            src={images[0].url}
            alt={book?.bookName}
            className="img-fluid book-image-container"
            onClick={() => handleImageClick(0)}
            onError={(e) => {
              e.target.src = '/api/placeholder/400/500';
            }}
          />
        </div>
      );
    }

    return (
      <div className="row g-2">
        {images.map((image, index) => (
          <div key={index} className="col-6 col-md-6">
            <img
              src={image.url}
              alt={`${book?.bookName} ${index + 1}`}
              className="img-fluid w-100 book-image-grid"
              onClick={() => handleImageClick(index)}
              onError={(e) => {
                e.target.src = '/api/placeholder/400/500';
              }}
            />
          </div>
        ))}
      </div>
    );
  };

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
              You need to login to your account to perform this action.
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

  // Fullscreen Image Modal
  const FullscreenImageModal = () => {
    if (!showImageFullscreen) return null;

    const images = book?.images || [];
    const currentImage = images[selectedImageIndex] || { url: '/api/placeholder/400/500' };

    return (
      <div className="fullscreen-modal">
        <button
          onClick={() => setShowImageFullscreen(false)}
          className="fullscreen-close-btn"
        >
          <X size={24} />
        </button>
        <img
          src={currentImage.url}
          alt={book?.bookName}
          className="fullscreen-image"
          onError={(e) => {
            e.target.src = '/api/placeholder/400/500';
          }}
        />
        {images.length > 1 && (
          <>
            <button
              onClick={() => setSelectedImageIndex(selectedImageIndex > 0 ? selectedImageIndex - 1 : images.length - 1)}
              className="fullscreen-nav-btn left"
            >
              <ChevronLeft size={24} />
            </button>
            <button
              onClick={() => setSelectedImageIndex(selectedImageIndex < images.length - 1 ? selectedImageIndex + 1 : 0)}
              className="fullscreen-nav-btn right"
            >
              <ChevronRight size={24} />
            </button>
          </>
        )}
      </div>
    );
  };

  // Share Modal
  const ShareModal = () => {
    if (!showShareModal) return null;

    const shareOptions = [
      { name: 'WhatsApp', platform: 'whatsapp', color: '#25D366', icon: MessageCircle },
      { name: 'Facebook', platform: 'facebook', color: '#1877F2', icon: ExternalLink },
      { name: 'Twitter', platform: 'twitter', color: '#1DA1F2', icon: ExternalLink },
      { name: 'Instagram', platform: 'instagram', color: '#E4405F', icon: ExternalLink }
    ];

    const handleCopyLink = () => {
      const currentUrl = window.location.href;
      navigator.clipboard.writeText(currentUrl)
        .then(() => {
          setLinkCopied(true);
          toast.success('Link copied to clipboard!', {
            position: 'top-right',
            autoClose: 2000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            style: {
              borderRadius: '10px',
              fontWeight: '500'
            }
          });
          // Reset the button state after 3 seconds
          setTimeout(() => {
            setLinkCopied(false);
          }, 3000);
        })
        .catch((err) => {
          console.error('Failed to copy link: ', err);
          toast.error('Failed to copy link to clipboard', {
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
        });
    };

    return (
      <div className="share-modal">
        <div className="share-modal-content">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h5 className="share-modal-header">Share this book</h5>
            <button
              onClick={() => {
                setShowShareModal(false);
                setLinkCopied(false); // Reset state when closing modal
              }}
              className="share-modal-close-btn"
            >
              <X size={24} />
            </button>
          </div>
          <div className="row g-3 mb-4">
            {shareOptions.map((option) => (
              <div key={option.platform} className="col-6">
                <button
                  onClick={() => handleShare(option.platform)}
                  className={`w-100 btn d-flex align-items-center justify-content-center share-option-btn share-option-${option.platform}`}
                >
                  <option.icon size={20} className="me-2" />
                  <span className="share-option-text">{option.name}</span>
                </button>
              </div>
            ))}
          </div>
          <div className="row">
            <div className="col-12">
              <button
                onClick={handleCopyLink}
                className={`w-100 btn d-flex align-items-center justify-content-center share-option-btn ${linkCopied ? 'share-option-copy-success' : 'share-option-copy'
                  }`}
              >
                {linkCopied ? (
                  <>
                    <Check size={20} className="me-2" />
                    <span className="share-option-text">Link Copied to Clipboard!</span>
                  </>
                ) : (
                  <>
                    <Share2 size={20} className="me-2" />
                    <span className="share-option-text">Copy Link</span>
                  </>
                )}
              </button>
            </div>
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
          <div className="text-center loading-container">
            <div className="spinner-border loading-spinner" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="loading-text">Loading book details...</p>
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
          <button className="btn btn-primary back-button" onClick={handleGoBack}>
            <ArrowLeft size={16} className="me-2" />
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!book) {
    return (
      <div>
        <Header />
        <div className="container mt-5">
          <div className="alert alert-warning" role="alert">
            Book not found
          </div>
          <button className="btn btn-primary back-button" onClick={handleGoBack}>
            <ArrowLeft size={16} className="me-2" />
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const images = book?.images || [];

  return (
    <div>
      <Header />
      {/* Toast Container */}
      <ToastContainer />

      <div className="container mt-3 mt-md-4">
        {/* Back Button */}
        <button
          className="btn btn-outline-primary mb-3 mb-md-4 back-button"
          onClick={handleGoBack}
        >
          <ArrowLeft size={16} className="me-2" />
          Back to Books
        </button>

        <div className="divider-container">
          <div className="header-divider"></div>
        </div>

        <div className="row g-4 g-md-5">
          {/* Book Images */}
          <div className="col-12 col-md-5">
            <div className="position-relative book-images-section">
              <ImageGallery images={images} />
              {book?.pricing?.discountPercentage > 0 && (
                <div className="discount-badge">
                  {book.pricing.discountPercentage}% OFF
                </div>
              )}
            </div>
          </div>

          {/* Book Details */}
          <div className="col-12 col-md-7">
            <div className="book-details">
              <h1 className="book-title">
                {book?.bookName}
              </h1>
              <p className="text-muted mb-3 book-author">
                <User size={16} className="me-2" />
                by {book?.author}
              </p>

              <StarRating
                rating={bookRating.averageRating}
                totalReviews={bookRating.totalReviews}
              />

              <div className="mt-3">
                <BookOpen size={16} className="me-2" />
                <span className="badge book-category-badge">
                  {book?.category?.category}
                </span>
              </div>

              <div className="mt-4">
                <div className="d-flex align-items-center flex-wrap">
                  <span className="book-price">
                    ₹{book?.pricing?.discountPrice || 0}
                  </span>
                  {book?.pricing?.discountPercentage > 0 && (
                    <>
                      <span className="text-decoration-line-through text-muted ms-3 book-original-price">
                        ₹{book.pricing.mrp}
                      </span>
                      <span className="text-success ms-2 book-discount-text">
                        ({book.pricing.discountPercentage}% OFF)
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div className="mt-3">
                <Package size={16} className="me-2" />
                <strong className="book-isbn">ISBN:</strong> {book?.isbn}
              </div>

              {/* Quantity and Actions */}
              <div className="mt-4 quantity-actions-section">
                <div className="mb-3">
                  <label htmlFor="quantity" className="form-label book-isbn">
                    Quantity:
                  </label>
                  <select
                    id="quantity"
                    className="form-select quantity-select"
                    value={quantity}
                    onChange={(e) => setQuantity(parseInt(e.target.value))}
                  >
                    {[1, 2, 3, 4, 5].map(num => (
                      <option key={num} value={num}>{num}</option>
                    ))}
                  </select>
                </div>

                <div className="d-flex flex-column flex-sm-row gap-3 mb-3">
                  <button
                    className={`btn btn-primary btn-lg btn-add-to-cart flex-fill ${(isAddingToCart || cartButtonDisabled) ? 'disabled' : ''
                      }`}
                    onClick={handleAddToCart}
                    disabled={isAddingToCart || cartButtonDisabled}
                    style={{
                      opacity: (isAddingToCart || cartButtonDisabled) ? 0.6 : 1,
                      cursor: (isAddingToCart || cartButtonDisabled) ? 'not-allowed' : 'pointer'
                    }}
                  >
                    {isAddingToCart ? (
                      <>
                        <Loader2 size={20} className="me-2 spinner-border spinner-border-sm" />
                        Adding to Cart...
                      </>
                    ) : cartButtonDisabled ? (
                      <>
                        <Check size={20} className="me-2" />
                        Added to Cart
                      </>
                    ) : (
                      <>
                        <ShoppingCart size={20} className="me-2" />
                        Add to Cart
                      </>
                    )}
                  </button>
                  <button
                    className="btn btn-success btn-lg btn-buy-now flex-fill"
                    onClick={handleBuyNow}
                  >
                    Buy Now
                  </button>
                </div>

                <div className="d-flex flex-column flex-sm-row gap-2">
                  <button
                    className={`btn btn-outline-secondary btn-wishlist flex-fill ${(isAddingToWishlist || wishlistButtonDisabled) ? 'disabled' : ''
                      }`}
                    onClick={handleWishlist}
                    disabled={isAddingToWishlist || wishlistButtonDisabled}
                    style={{
                      opacity: (isAddingToWishlist || wishlistButtonDisabled) ? 0.6 : 1,
                      cursor: (isAddingToWishlist || wishlistButtonDisabled) ? 'not-allowed' : 'pointer'
                    }}
                  >
                    {isAddingToWishlist ? (
                      <>
                        <Loader2 size={16} className="me-2 spinner-border spinner-border-sm" />
                        Adding to Wishlist...
                      </>
                    ) : wishlistButtonDisabled ? (
                      <>
                        <Check size={16} className="me-2" />
                        Added to Wishlist
                      </>
                    ) : (
                      <>
                        <Heart size={16} className="me-2" />
                        Wishlist
                      </>
                    )}
                  </button>
                  <button
                    className="btn btn-outline-secondary btn-share flex-fill"
                    onClick={() => setShowShareModal(true)}
                  >
                    <Share2 size={16} className="me-2" />
                    Share
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Book Specifications */}
        <div className="row mt-4 mt-md-5">
          <div className="col-12">
            <div className="specifications-section">
              <h3 className="specifications-title">
                Book Specifications
              </h3>
              <div className="card specifications-card">
                <div className="card-body">
                  {/* Description */}
                  {book?.description && (
                    <div className="mb-4">
                      <h5 className="description-title">
                        Description
                      </h5>
                      <p className="text-muted description-text">
                        {showFullDescription ? book.description : truncateText(book.description, 4)}
                      </p>
                      {book.description.split(' ').length > 60 && (
                        <button
                          className="btn btn-link p-0 text-decoration-none read-more-btn"
                          onClick={() => setShowFullDescription(!showFullDescription)}
                        >
                          {showFullDescription ? 'Read Less' : 'Read More'}
                        </button>
                      )}
                    </div>
                  )}

                  {/* Product Details */}
                  <div>
                    <h5 className="product-details-title">
                      Product Details
                    </h5>
                    <div className="row g-3">
                      <div className="col-md-6">
                        <p className="product-detail-item">
                          <strong>Author:</strong> {book?.author}
                        </p>
                        <p className="product-detail-item">
                          <strong>Category:</strong> {book?.category?.category}
                        </p>
                        <p className="product-detail-item">
                          <strong>ISBN:</strong> {book?.isbn}
                        </p>
                      </div>
                      <div className="col-md-6">
                        <p className="product-detail-item">
                          <strong>MRP:</strong> ₹{book?.pricing?.mrp || 0}
                        </p>
                        <p className="product-detail-item">
                          <strong>Discount Price:</strong> ₹{book?.pricing?.discountPrice || 0}
                        </p>
                        {book?.pricing?.discountPercentage > 0 && (
                          <p className="product-detail-savings">
                            <strong>You Save:</strong> ₹{(book.pricing.mrp || 0) - (book.pricing.discountPrice || 0)} ({book.pricing.discountPercentage}% off)
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section - Using BookReview Component */}
        <div className="reviews-section">
          <BookReview
            bookId={id}
            bookName={book?.bookName}
            onReviewUpdate={updateBookRating}
          />
        </div>

        {/* Related Books Section - Using RelatedBooks Component */}
        {book && (
          <div className="row mt-4 mt-md-5">
            <div className="col-12">
              <div className="related-books-section">
                <RelatedBooks currentBook={book} />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <LoginModal />
      <FullscreenImageModal />
      <ShareModal />
    </div>
  );
}