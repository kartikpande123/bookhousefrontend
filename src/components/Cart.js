import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, ShoppingCart, Loader, Plus, Minus, CheckSquare, Square, ArrowLeft, Heart, Star, Trash2 } from 'lucide-react';
import Header from './Header';
import Footer from './Footer';
import API_BASE_URL from './ApiConfig';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import "./Cart.css"

export default function Cart() {
    const navigate = useNavigate();
    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [removingItems, setRemovingItems] = useState(new Set());
    const [updatingQuantity, setUpdatingQuantity] = useState(new Set());
    const [selectedItems, setSelectedItems] = useState(new Set());
    const [processingCheckout, setProcessingCheckout] = useState(false);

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

    // Fetch cart using SSE
    const fetchCart = () => {
        if (!isUserLoggedIn()) {
            setError('Please login to view your cart');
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
                if (data.success && data.data.cart) {
                    const cartArray = Object.values(data.data.cart);
                    setCartItems(cartArray);
                    // Select all items by default
                    const allItemIds = new Set(cartArray.map(item => item.bookId));
                    setSelectedItems(allItemIds);
                } else {
                    setCartItems([]);
                }
                setLoading(false);
                eventSource.close();
            } catch (err) {
                console.error('Error parsing SSE data:', err);
                setError('Error loading cart');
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
                setError('Error loading cart');
                setLoading(false);
                eventSource.close();
            }
        });

        eventSource.addEventListener('error', (event) => {
            try {
                const data = JSON.parse(event.data);
                setError(data.message || 'Error loading cart');
                setLoading(false);
                eventSource.close();
            } catch (err) {
                console.error('SSE error:', err);
                setError('Error loading cart');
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

        return () => {
            eventSource.close();
        };
    };

    // Remove item from cart
    const removeFromCart = async (bookId, bookName) => {
        if (!isUserLoggedIn()) {
            toast.error('Please login to manage your cart');
            return;
        }

        setRemovingItems(prev => new Set(prev).add(bookId));

        try {
            const userPhone = localStorage.getItem('userPhone');
            const response = await fetch(`${API_BASE_URL}/api/users/cart/remove`, {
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
                setCartItems(prev => prev.filter(item => item.bookId !== bookId));
                setSelectedItems(prev => {
                    const newSet = new Set(prev);
                    newSet.delete(bookId);
                    return newSet;
                });

                toast.success(`${bookName} removed from cart`, {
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
            console.error('Error removing from cart:', error);
            toast.error('Failed to remove item from cart', {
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

    // Update quantity with event handling fix
    const updateQuantity = async (bookId, newQuantity, event) => {
        // Prevent default behavior and stop propagation
        if (event) {
            event.preventDefault();
            event.stopPropagation();
        }

        // Check constraints: minimum 1, maximum 5
        if (!isUserLoggedIn() || newQuantity < 1 || newQuantity > 5) {
            if (newQuantity > 5) {
                toast.warning('Maximum quantity allowed is 5 per item', {
                    position: 'top-right',
                    autoClose: 3000,
                    style: { borderRadius: '10px', fontWeight: '500' }
                });
            }
            return;
        }

        setUpdatingQuantity(prev => new Set(prev).add(bookId));

        try {
            const userPhone = localStorage.getItem('userPhone');
            const response = await fetch(`${API_BASE_URL}/api/users/cart/update`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    userPhone: userPhone,
                    bookId: bookId,
                    quantity: newQuantity
                })
            });

            const data = await response.json();

            if (data.success) {
                // Update local state
                setCartItems(prev =>
                    prev.map(item =>
                        item.bookId === bookId
                            ? { ...item, quantity: newQuantity }
                            : item
                    )
                );

                // Show success message for significant changes
                if (Math.abs(newQuantity - (cartItems.find(item => item.bookId === bookId)?.quantity || 1)) > 1) {
                    toast.success('Quantity updated successfully', {
                        position: 'top-right',
                        autoClose: 2000,
                        style: { borderRadius: '10px', fontWeight: '500' }
                    });
                }
            } else {
                toast.error(`Error: ${data.message}`, {
                    position: 'top-right',
                    autoClose: 4000,
                    style: { borderRadius: '10px', fontWeight: '500' }
                });
            }
        } catch (error) {
            console.error('Error updating quantity:', error);
            toast.error('Failed to update quantity', {
                position: 'top-right',
                autoClose: 4000,
                style: { borderRadius: '10px', fontWeight: '500' }
            });
        } finally {
            setUpdatingQuantity(prev => {
                const newSet = new Set(prev);
                newSet.delete(bookId);
                return newSet;
            });
        }
    };

    // Toggle item selection
    const toggleItemSelection = (bookId) => {
        setSelectedItems(prev => {
            const newSet = new Set(prev);
            if (newSet.has(bookId)) {
                newSet.delete(bookId);
            } else {
                newSet.add(bookId);
            }
            return newSet;
        });
    };

    // Toggle all items selection
    const toggleAllSelection = () => {
        if (selectedItems.size === cartItems.length) {
            setSelectedItems(new Set());
        } else {
            setSelectedItems(new Set(cartItems.map(item => item.bookId)));
        }
    };

    // Calculate order summary
    const calculateOrderSummary = () => {
        const selectedCartItems = cartItems.filter(item => selectedItems.has(item.bookId));

        let totalMRP = 0;
        let totalDiscountPrice = 0;
        let totalItems = 0;

        selectedCartItems.forEach(item => {
            const quantity = item.quantity || 1;
            const pricing = item.pricing || {};
            const mrp = pricing.mrp || 0;
            const discountPrice = pricing.discountPrice || mrp;

            totalMRP += mrp * quantity;
            totalDiscountPrice += discountPrice * quantity;
            totalItems += quantity;
        });

        const totalDiscount = totalMRP - totalDiscountPrice;
        const discountPercentage = totalMRP > 0 ? Math.round((totalDiscount / totalMRP) * 100) : 0;

        return {
            totalItems,
            totalMRP,
            totalDiscount,
            totalDiscountPrice,
            discountPercentage,
            selectedCount: selectedCartItems.length
        };
    };

    // Navigate to book details
    const handleBookClick = (bookId) => {
        navigate(`/book/${bookId}`);
    };

    // Handle checkout
    // Updated handleCheckout function for Cart component
    const handleCheckout = () => {
        // Check if user is logged in
        if (!isUserLoggedIn()) {
            toast.error('Please login to proceed with checkout');
            navigate('/login');
            return;
        }

        // Check if any items are selected
        if (selectedItems.size === 0) {
            toast.warning('Please select at least one item to checkout', {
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
        }

        // Check if cart is empty
        if (cartItems.length === 0) {
            toast.error('Your cart is empty');
            return;
        }

        setProcessingCheckout(true);

        try {
            // Get selected cart items with full details
            const selectedCartItems = cartItems.filter(item =>
                selectedItems.has(item.bookId)
            );

            // Validate selected items
            if (selectedCartItems.length === 0) {
                throw new Error('Selected items not found in cart');
            }

            // Calculate order summary
            const orderSummary = calculateOrderSummary();

            // Simulate checkout process (remove in production)
            setTimeout(() => {
                setProcessingCheckout(false);

                toast.success('Proceeding to checkout...', {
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

                // Navigate to checkout page with selected items and their details
                navigate('/checkout', {
                    state: {
                        selectedItems: Array.from(selectedItems),
                        selectedCartItems: selectedCartItems,
                        orderSummary: orderSummary,
                        totalItems: cartItems.length,
                        userPhone: localStorage.getItem('userPhone')
                    }
                });
            }, 1000);

        } catch (error) {
            console.error('Checkout error:', error);
            setProcessingCheckout(false);

            toast.error('Failed to proceed to checkout. Please try again.', {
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

    // Alternative version without setTimeout (for production use)
    const handleCheckoutProduction = () => {
        // Check if user is logged in
        if (!isUserLoggedIn()) {
            toast.error('Please login to proceed with checkout');
            navigate('/login');
            return;
        }

        // Check if any items are selected
        if (selectedItems.size === 0) {
            toast.warning('Please select at least one item to checkout');
            return;
        }

        // Check if cart is empty
        if (cartItems.length === 0) {
            toast.error('Your cart is empty');
            return;
        }

        setProcessingCheckout(true);

        try {
            // Get selected cart items with full details
            const selectedCartItems = cartItems.filter(item =>
                selectedItems.has(item.bookId)
            );

            // Validate selected items
            if (selectedCartItems.length === 0) {
                throw new Error('Selected items not found in cart');
            }

            // Calculate order summary
            const orderSummary = calculateOrderSummary();

            // Navigate to checkout page immediately
            navigate('/checkout', {
                state: {
                    selectedItems: Array.from(selectedItems),
                    selectedCartItems: selectedCartItems,
                    orderSummary: orderSummary,
                    totalItems: cartItems.length,
                    userPhone: localStorage.getItem('userPhone')
                }
            });

        } catch (error) {
            console.error('Checkout error:', error);
            setProcessingCheckout(false);

            toast.error('Failed to proceed to checkout. Please try again.');
        }
    };

    // Cart Item Component
    const CartItemRow = ({ item }) => {
        const isRemoving = removingItems.has(item.bookId);
        const isUpdating = updatingQuantity.has(item.bookId);
        const isSelected = selectedItems.has(item.bookId);
        const pricing = item.pricing || {};
        const discountPrice = pricing.discountPrice || 0;
        const mrp = pricing.mrp || 0;
        const discountPercentage = pricing.discountPercentage || 0;
        const quantity = item.quantity || 1;

        return (
            <div className={`cart-item-row ${isSelected ? 'cart-selected' : ''}`}>
                <div className="row align-items-center">
                    {/* Checkbox */}
                    <div className="col-auto">
                        <div className="cart-checkbox-wrapper">
                            <button
                                type="button"
                                className="cart-checkbox-btn"
                                onClick={() => toggleItemSelection(item.bookId)}
                            >
                                {isSelected ? (
                                    <CheckSquare size={20} className="text-primary" />
                                ) : (
                                    <Square size={20} className="text-muted" />
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Book Image */}
                    <div className="col-auto">
                        <div className="cart-book-image-container">
                            <img
                                src={item.images?.[0]?.url || '/api/placeholder/100/120'}
                                className="cart-book-image"
                                alt={item.bookName || 'Book'}
                                onClick={() => handleBookClick(item.bookId)}
                                onError={(e) => {
                                    e.target.src = '/api/placeholder/100/120';
                                }}
                            />
                            <div className="cart-image-overlay">
                                <span className="cart-view-text">View</span>
                            </div>
                        </div>
                    </div>

                    {/* Book Details */}
                    <div className="col">
                        <div className="cart-book-details">
                            <div className="cart-book-header">
                                <h6
                                    className="cart-book-title"
                                    onClick={() => handleBookClick(item.bookId)}
                                >
                                    {item.bookName || 'Unknown Title'}
                                </h6>
                                <button
                                    type="button"
                                    className="cart-remove-btn"
                                    onClick={() => removeFromCart(item.bookId, item.bookName)}
                                    disabled={isRemoving}
                                    title="Remove from cart"
                                >
                                    {isRemoving ? (
                                        <Loader size={18} className="animate-spin" />
                                    ) : (
                                        <Trash2 size={18} />
                                    )}
                                </button>
                            </div>

                            <div className="cart-book-meta">
                                <span className="cart-author">by {item.author || 'Unknown Author'}</span>
                            </div>

                            <div className="cart-pricing-section">
                                <div className="cart-price-row">
                                    <span className="cart-current-price">₹{discountPrice}</span>
                                    {discountPercentage > 0 && mrp > 0 && (
                                        <>
                                            <span className="cart-original-price">₹{mrp}</span>
                                            <span className="cart-discount-badge">
                                                {discountPercentage}% OFF
                                            </span>
                                        </>
                                    )}
                                </div>
                                <div className="cart-savings">
                                    {discountPercentage > 0 && (
                                        <span className="cart-savings-text">
                                            Save ₹{mrp - discountPrice} per item
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Quantity Controls - Fixed with proper event handling */}
                            <div className="cart-quantity-section">
                                <span className="cart-quantity-label">Quantity:</span>
                                <div className="cart-quantity-controls">
                                    <button
                                        type="button"
                                        className="cart-quantity-btn cart-decrease"
                                        onClick={(e) => updateQuantity(item.bookId, quantity - 1, e)}
                                        disabled={quantity <= 1 || isUpdating}
                                        title={quantity <= 1 ? "Minimum quantity is 1" : "Decrease quantity"}
                                    >
                                        <Minus size={14} />
                                    </button>
                                    <span className="cart-quantity-display">{quantity}</span>
                                    <button
                                        type="button"
                                        className="cart-quantity-btn cart-increase"
                                        onClick={(e) => updateQuantity(item.bookId, quantity + 1, e)}
                                        disabled={quantity >= 5 || isUpdating}
                                        title={quantity >= 5 ? "Maximum quantity is 5" : "Increase quantity"}
                                    >
                                        <Plus size={14} />
                                    </button>
                                </div>
                                {isUpdating && (
                                    <div className="cart-updating-indicator">
                                        <Loader size={14} className="animate-spin" />
                                        <span>Updating...</span>
                                    </div>
                                )}
                                <div className="cart-quantity-info">
                                    <small className="text-muted">Max: 5 per item</small>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    useEffect(() => {
        const cleanup = fetchCart();
        return cleanup;
    }, []);

    const orderSummary = calculateOrderSummary();

    if (!isUserLoggedIn()) {
        return (
            <div>
                <Header />
                <ToastContainer />
                <div className="container mt-5">
                    <div className="cart-empty-state">
                        <div className="cart-empty-icon">
                            <ShoppingCart size={80} />
                        </div>
                        <h3>Login Required</h3>
                        <p>Please login to view your cart and start shopping</p>
                        <button
                            type="button"
                            className="btn btn-primary btn-lg"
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
                    <div className="cart-loading-state">
                        <div className="cart-loading-spinner">
                            <div className="spinner-border text-primary" role="status">
                                <span className="visually-hidden">Loading...</span>
                            </div>
                        </div>
                        <h4>Loading your cart...</h4>
                        <p>Please wait while we fetch your items</p>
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
                    <div className="cart-error-state">
                        <div className="cart-error-icon">
                            <X size={80} />
                        </div>
                        <h3>Something went wrong</h3>
                        <p>{error}</p>
                        <button
                            type="button"
                            className="btn btn-primary btn-lg"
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

    return (
        <div>
            <Header />
            <ToastContainer />

            <div className="cart-container">
                <div className="container">
                    {/* Breadcrumb */}
                    <nav aria-label="breadcrumb" className="cart-breadcrumb-nav">
                        <ol className="breadcrumb">
                            <li className="breadcrumb-item">
                                <button
                                    type="button"
                                    className="cart-breadcrumb-link"
                                    onClick={() => navigate('/')}
                                >
                                    Home
                                </button>
                            </li>
                            <li className="breadcrumb-item active">Shopping Cart</li>
                        </ol>
                    </nav>

                    {/* Page Header */}
                    <div className="cart-page-header">
                        <div className="cart-header-content">
                            <div className="cart-header-left">
                                <h1 className="cart-page-title">
                                    <ShoppingCart size={36} className="cart-title-icon" />
                                    Shopping Cart
                                </h1>
                                <p className="cart-page-subtitle">
                                    {cartItems.length} {cartItems.length === 1 ? 'item' : 'items'} in your cart
                                </p>
                            </div>
                            <button
                                type="button"
                                className="btn btn-outline-primary mb-3 mb-md-4"
                                onClick={() => navigate('/')}
                            >
                                <ArrowLeft size={18} />
                                Continue Shopping
                            </button>
                        </div>
                    </div>

                    {/* Cart Content */}
                    {cartItems.length === 0 ? (
                        <div className="cart-empty-cart">
                            <div className="cart-empty-icon">
                                <ShoppingCart size={80} />
                            </div>
                            <h3>Your cart is empty</h3>
                            <p>Discover amazing books and add them to your cart</p>
                            <button
                                type="button"
                                className="btn btn-primary btn-lg"
                                onClick={() => navigate('/')}
                            >
                                Start Shopping
                            </button>
                        </div>
                    ) : (
                        <div className="cart-content">
                            <div className="row">
                                {/* Cart Items */}
                                <div className="col-lg-8">
                                    <div className="cart-items-section">
                                        {/* Select All Header */}
                                        <div className="cart-select-all-header">
                                            <button
                                                type="button"
                                                className="cart-select-all-btn"
                                                onClick={toggleAllSelection}
                                            >
                                                {selectedItems.size === cartItems.length && cartItems.length > 0 ? (
                                                    <CheckSquare size={18} className="text-primary" />
                                                ) : (
                                                    <Square size={18} className="text-muted" />
                                                )}
                                                <span>Select All Items</span>
                                            </button>
                                            <span className="cart-selection-count">
                                                {selectedItems.size} of {cartItems.length} selected
                                            </span>
                                        </div>

                                        {/* Cart Items */}
                                        <div className="cart-items-list">
                                            {cartItems.map(item => (
                                                <CartItemRow key={item.bookId} item={item} />
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Order Summary - Fixed Position */}
                                <div className="col-lg-4">
                                    <div className="cart-order-summary-wrapper">
                                        <div className="cart-order-summary-card">
                                            <div className="cart-summary-header">
                                                <h4>Order Summary</h4>
                                                <span className="cart-item-count">{orderSummary.selectedCount} items</span>
                                            </div>

                                            <div className="cart-summary-body">
                                                <div className="cart-summary-row">
                                                    <span>Subtotal ({orderSummary.totalItems} items)</span>
                                                    <span>₹{orderSummary.totalMRP}</span>
                                                </div>

                                                {orderSummary.totalDiscount > 0 && (
                                                    <div className="cart-summary-row cart-discount-row">
                                                        <span>Discount ({orderSummary.discountPercentage}%)</span>
                                                        <span className="cart-discount-amount">-₹{orderSummary.totalDiscount}</span>
                                                    </div>
                                                )}

                                                <div className="cart-summary-divider"></div>

                                                <div className="cart-summary-row cart-total-row">
                                                    <span>Total Amount</span>
                                                    <span className="cart-total-amount">₹{orderSummary.totalDiscountPrice}</span>
                                                </div>

                                                {orderSummary.totalDiscount > 0 && (
                                                    <div className="cart-savings-badge">
                                                        <span>You're saving ₹{orderSummary.totalDiscount}!</span>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="cart-summary-footer">
                                                <button
                                                    type="button"
                                                    className="cart-checkout-btn"
                                                    onClick={handleCheckout}
                                                    disabled={selectedItems.size === 0 || processingCheckout}
                                                >
                                                    {processingCheckout ? (
                                                        <>
                                                            <Loader size={18} className="animate-spin" />
                                                            Processing...
                                                        </>
                                                    ) : (
                                                        <>
                                                            Proceed to Checkout
                                                            {selectedItems.size > 0 && (
                                                                <span className="cart-checkout-count">({selectedItems.size})</span>
                                                            )}
                                                        </>
                                                    )}
                                                </button>

                                                {selectedItems.size === 0 && (
                                                    <p className="cart-checkout-note">
                                                        Select items to proceed with checkout
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <Footer />
        </div>
    );
}