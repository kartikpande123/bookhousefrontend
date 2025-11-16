import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, Loader, CreditCard, Shield, Truck, CheckCircle, X } from 'lucide-react';
import API_BASE_URL from './ApiConfig';
import { toast, ToastContainer } from 'react-toastify';
import AddressSection from './AddressSection'; // Import the separate component
import HeaderForCheckout from './HeaderForCheckout'; // Import the header component
import 'react-toastify/dist/ReactToastify.css';
import 'bootstrap/dist/css/bootstrap.min.css';

export default function Checkout() {
    const navigate = useNavigate();
    const location = useLocation();
    const [checkoutItems, setCheckoutItems] = useState([]);
    const [orderSummary, setOrderSummary] = useState({});
    const [loading, setLoading] = useState(true);
    const [processingPayment, setProcessingPayment] = useState(false);
    const [selectedAddressId, setSelectedAddressId] = useState('');
    const [userAddresses, setUserAddresses] = useState([]);
    const [userInfo, setUserInfo] = useState({ name: '', phone: '', email: '' });
    const [showPaymentModal, setShowPaymentModal] = useState(false);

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
                setUserInfo({
                    name: userName || 'User',
                    phone: userPhone,
                    email: userEmail || ''
                });
            }
        } catch (error) {
            console.error('Error getting user info from localStorage:', error);
            setUserInfo({
                name: 'User',
                phone: localStorage.getItem('userPhone') || '',
                email: ''
            });
        }
    };

    // Handle addresses change from AddressSection component
    const handleAddressesChange = (addresses) => {
        setUserAddresses(addresses);
    };

    // Fetch selected items details
    const fetchCheckoutItems = async () => {
        if (!isUserLoggedIn()) {
            toast.error('Please login to continue checkout');
            navigate('/login');
            return;
        }

        // Check if we have selected items from cart
        const state = location.state;
        if (!state || !state.selectedItems || state.selectedItems.length === 0) {
            toast.error('No items selected for checkout');
            navigate('/cart');
            return;
        }

        try {
            // If selectedCartItems are passed directly from Cart component, use them
            if (state.selectedCartItems && state.selectedCartItems.length > 0) {
                setCheckoutItems(state.selectedCartItems);

                // Use order summary from Cart if available, otherwise calculate
                if (state.orderSummary) {
                    setOrderSummary(state.orderSummary);
                } else {
                    const summary = calculateOrderSummary(state.selectedCartItems);
                    setOrderSummary(summary);
                }

                setLoading(false);
                return;
            }

            // Fallback: Fetch from API if selectedCartItems not provided
            const userPhone = localStorage.getItem('userPhone');
            const response = await fetch(`${API_BASE_URL}/api/users?phone=${userPhone}`);

            // Check if response is ok before parsing
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();

            if (data.success && data.data.cart) {
                const allCartItems = Object.values(data.data.cart);
                const selectedCartItems = allCartItems.filter(item =>
                    state.selectedItems.includes(item.bookId)
                );

                if (selectedCartItems.length === 0) {
                    toast.error('Selected items not found in cart');
                    navigate('/cart');
                    return;
                }

                setCheckoutItems(selectedCartItems);

                // Calculate order summary
                const summary = calculateOrderSummary(selectedCartItems);
                setOrderSummary(summary);

                setLoading(false);
            } else {
                toast.error('Failed to load checkout items');
                navigate('/cart');
            }
        } catch (error) {
            console.error('Error fetching checkout items:', error);
            toast.error('Error loading checkout items');
            navigate('/cart');
        }
    };

    // Calculate order summary
    const calculateOrderSummary = (items) => {
        let totalMRP = 0;
        let totalDiscountPrice = 0;
        let totalItems = 0;

        items.forEach(item => {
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

        // Delivery is always free
        const deliveryCharges = 0;
        const finalTotal = totalDiscountPrice; // No delivery charges added

        return {
            totalItems,
            totalMRP,
            totalDiscount,
            totalDiscountPrice,
            deliveryCharges,
            finalTotal,
            discountPercentage,
            selectedCount: items.length
        };
    };

    // Handle payment button click
    const handlePaymentClick = () => {
        if (!selectedAddressId) {
            toast.error('Please select a delivery address');
            return;
        }
        setShowPaymentModal(true);
    };

    // Handle order submission with simple alert
    // Updated handleSubmitOrder function for your React component
    const handleSubmitOrder = async () => {
        const selectedAddress = userAddresses.find(addr => addr._id === selectedAddressId);
        if (!selectedAddress) {
            toast.error('Selected address not found');
            return;
        }

        setProcessingPayment(true);
        setShowPaymentModal(false);

        try {
            const userPhone = localStorage.getItem('userPhone');

            // Prepare order data
            const orderData = {
                userPhone: userPhone,
                selectedAddressId: selectedAddressId,
                checkoutItems: checkoutItems,
                orderSummary: orderSummary,
                paymentMethod: 'Cash on Delivery'
            };

            // Submit order to API
            const response = await fetch(`${API_BASE_URL}/api/users/orders`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(orderData)
            });

            const result = await response.json();

            if (result.success) {
                // Remove items from cart after successful order
                await removeOrderedItemsFromCart();

                // Show success toast
                toast.success('Order placed successfully!', {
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

                // Show order ID toast
                toast.info(`Order ID: ${result.data.orderId}`, {
                    position: 'top-right',
                    autoClose: 5000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                    style: {
                        borderRadius: '10px',
                        fontWeight: '500'
                    }
                });

                // Navigate to orders page or home after successful order
                setTimeout(() => {
                    navigate('/', {
                        state: {
                            message: 'Order placed successfully!',
                            orderId: result.data.orderId
                        }
                    });
                }, 3000);

            } else {
                throw new Error(result.message || 'Failed to place order');
            }

        } catch (error) {
            console.error('Order submission error:', error);

            let errorMessage = 'Order submission failed. Please try again.';
            if (error.message) {
                errorMessage = error.message;
            }

            toast.error(errorMessage, {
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
            setProcessingPayment(false);
        }
    };

    // Remove ordered items from cart after successful order
    const removeOrderedItemsFromCart = async () => {
        try {
            const userPhone = localStorage.getItem('userPhone');
            const removePromises = checkoutItems.map(item =>
                fetch(`${API_BASE_URL}/api/users/cart/remove`, {
                    method: 'DELETE',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        userPhone: userPhone,
                        bookId: item.bookId
                    })
                })
            );

            await Promise.all(removePromises);
        } catch (error) {
            console.error('Error removing items from cart:', error);
            // Don't show error to user as order was successful
        }
    };

    // Navigate to book details
    const handleBookClick = (bookId) => {
        navigate(`/book/${bookId}`);
    };

    // Payment Modal Component with fixed radio button alignment
    const PaymentModal = () => (
        <div className={`modal fade ${showPaymentModal ? 'show' : ''}`}
            style={{ display: showPaymentModal ? 'block' : 'none' }}
            tabIndex="-1"
            role="dialog">
            <div className="modal-dialog modal-dialog-centered" role="document">
                <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title">Payment Method</h5>
                        <button
                            type="button"
                            className="btn-close"
                            onClick={() => setShowPaymentModal(false)}
                            aria-label="Close"
                        ></button>
                    </div>
                    <div className="modal-body">
                        <div className="payment-option">
                            <div className="form-check d-flex align-items-center">
                                <input
                                    className="form-check-input mt-0 me-3"
                                    type="radio"
                                    name="paymentMethod"
                                    id="cashOnDelivery"
                                    checked={true}
                                    readOnly
                                />
                                <label className="form-check-label" htmlFor="cashOnDelivery">
                                    <div className="d-flex align-items-center">
                                        <div className="me-3">
                                            <Truck size={24} className="text-primary" />
                                        </div>
                                        <div>
                                            <div className="fw-bold">Cash on Delivery</div>
                                            <small className="text-muted">Pay when your order arrives</small>
                                        </div>
                                    </div>
                                </label>
                            </div>
                        </div>
                        <div className="mt-3">
                            <div className="alert alert-info">
                                <small>
                                    <CheckCircle size={16} className="me-2" />
                                    Your order will be delivered to your selected address.
                                    Payment will be collected at the time of delivery.
                                </small>
                            </div>
                        </div>
                    </div>
                    <div className="modal-footer">
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => setShowPaymentModal(false)}
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            className="btn btn-primary"
                            onClick={handleSubmitOrder}
                            disabled={processingPayment}
                        >
                            {processingPayment ? (
                                <>
                                    <Loader size={16} className="me-2 spinner-border spinner-border-sm" />
                                    Submitting Order...
                                </>
                            ) : (
                                'Submit Your Order'
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );

    // Checkout Item Component with improved styling
    const CheckoutItemRow = ({ item }) => {
        const pricing = item.pricing || {};
        const discountPrice = pricing.discountPrice || 0;
        const mrp = pricing.mrp || 0;
        const discountPercentage = pricing.discountPercentage || 0;
        const quantity = item.quantity || 1;

        return (
            <div className="cart-item mb-3 p-3 border rounded">
                <div className="row align-items-center">
                    {/* Book Image */}
                    <div className="col-md-2 col-3">
                        <img
                            src={item.images?.[0]?.url || '/api/placeholder/100/130'}
                            className="img-fluid rounded"
                            alt={item.bookName || 'Book'}
                            onClick={() => handleBookClick(item.bookId)}
                            style={{
                                cursor: 'pointer',
                                maxHeight: '130px',
                                objectFit: 'cover'
                            }}
                            onError={(e) => {
                                e.target.src = '/api/placeholder/100/130';
                            }}
                        />
                    </div>

                    {/* Book Details */}
                    <div className="col-md-6 col-9">
                        <h6
                            className="mb-1 text-primary"
                            onClick={() => handleBookClick(item.bookId)}
                            style={{ cursor: 'pointer' }}
                        >
                            {item.bookName || 'Unknown Title'}
                        </h6>
                        <p className="text-muted mb-1 small">by {item.author || 'Unknown Author'}</p>

                        <div className="d-flex align-items-center mb-2">
                            <span className="h6 text-success me-2 mb-0">₹{discountPrice}</span>
                            {discountPercentage > 0 && mrp > 0 && (
                                <>
                                    <span className="text-muted text-decoration-line-through small me-2">₹{mrp}</span>
                                    <span className="badge bg-success small">
                                        {discountPercentage}% OFF
                                    </span>
                                </>
                            )}
                        </div>

                        <div className="small text-muted">
                            Quantity: {quantity}
                        </div>
                    </div>

                    {/* Item Total */}
                    <div className="col-md-4 text-end">
                        <div className="h6 text-dark mb-0">₹{(discountPrice * quantity).toFixed(2)}</div>
                        <small className="text-muted">Total</small>
                    </div>
                </div>
            </div>
        );
    };

    useEffect(() => {
        fetchCheckoutItems();
        getUserInfoFromStorage(); // Use localStorage instead of API call
    }, []);

    if (!isUserLoggedIn()) {
        return (
            <div>
                <HeaderForCheckout />
                <ToastContainer />
                <div className="container mt-5">
                    <div className="text-center">
                        <h3>Login Required</h3>
                        <p>Please login to continue with checkout</p>
                        <button
                            type="button"
                            className="btn btn-primary btn-lg"
                            onClick={() => navigate('/login')}
                        >
                            Go to Login
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div>
                <HeaderForCheckout />
                <ToastContainer />
                <div className="container mt-5">
                    <div className="text-center">
                        <div className="spinner-border text-primary" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                        <h4 className="mt-3">Loading checkout...</h4>
                        <p>Please wait while we prepare your order</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div>
            <HeaderForCheckout />
            <ToastContainer />

            <div className="checkout-container" style={{ backgroundColor: '#f8f9fa', minHeight: '100vh', paddingTop: '2rem', paddingBottom: '2rem' }}>
                <div className="container">
                    {/* Breadcrumb */}
                    <nav aria-label="breadcrumb" className="mb-4">
                        <ol className="breadcrumb">
                            <li className="breadcrumb-item">
                                <button
                                    type="button"
                                    className="btn btn-link p-0"
                                    onClick={() => navigate('/')}
                                >
                                    Home
                                </button>
                            </li>
                            <li className="breadcrumb-item">
                                <button
                                    type="button"
                                    className="btn btn-link p-0"
                                    onClick={() => navigate('/cart')}
                                >
                                    Cart
                                </button>
                            </li>
                            <li className="breadcrumb-item active">Checkout</li>
                        </ol>
                    </nav>

                    {/* Page Header */}
                    <div className="checkout-page-header mb-4">
                        <div className="d-flex justify-content-between align-items-center">
                            <div>
                                <h1 className="checkout-page-title">
                                    <CreditCard size={36} className="me-2" />
                                    Checkout
                                </h1>
                                <p className="checkout-page-subtitle">
                                    Review your order and complete payment
                                </p>
                            </div>
                            <button
                                type="button"
                                className="btn btn-outline-primary"
                                onClick={() => navigate('/cart')}
                            >
                                <ArrowLeft size={18} className="me-2" />
                                Back to Cart
                            </button>
                        </div>
                    </div>

                    <div className="row">
                        {/* Left Column */}
                        <div className="col-lg-8">
                            {/* Address Section Component */}
                            <AddressSection
                                userInfo={userInfo}
                                selectedAddressId={selectedAddressId}
                                setSelectedAddressId={setSelectedAddressId}
                                onAddressesChange={handleAddressesChange}
                            />

                            {/* Order Items */}
                            <div className="card shadow-sm mb-4">
                                <div className="card-header bg-white">
                                    <h5 className="mb-0">
                                        <ShoppingCart size={20} className="me-2" />
                                        Order Items ({checkoutItems.length})
                                    </h5>
                                </div>
                                <div className="card-body">
                                    {checkoutItems.map(item => (
                                        <CheckoutItemRow key={item.bookId} item={item} />
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Order Summary */}
                        <div className="col-lg-4">
                            <div className="card shadow-sm" style={{
                                position: 'sticky',
                                top: '120px', // Adjusted to account for header height
                                zIndex: 10
                            }}>
                                <div className="card-header bg-primary text-white">
                                    <h5 className="mb-0">Order Summary</h5>
                                </div>
                                <div className="card-body">
                                    {/* Original Price */}
                                    <div className="d-flex justify-content-between mb-2">
                                        <span className="text-muted">Subtotal ({orderSummary.totalItems} items)</span>
                                        <span className="text-muted">₹{orderSummary.totalMRP?.toFixed(2) || '0.00'}</span>
                                    </div>

                                    {/* Discount */}
                                    {orderSummary.totalDiscount > 0 && (
                                        <div className="d-flex justify-content-between mb-2">
                                            <span className="text-danger">Discount (40%)</span>
                                            <span className="text-danger">-₹{orderSummary.totalDiscount?.toFixed(2) || '0.00'}</span>
                                        </div>
                                    )}

                                    {/* Delivery Charges - Always show as FREE */}
                                    <div className="d-flex justify-content-between mb-2">
                                        <span>Delivery Charges</span>
                                        <span className="text-success fw-bold">FREE</span>
                                    </div>

                                    {/* Free delivery message */}
                                    <div className="mb-3">
                                        <div className="alert alert-success py-2 mb-0">
                                            <small className="text-success fw-bold">
                                                <CheckCircle size={14} className="me-1" />
                                                🎉 FREE DELIVERY on all orders
                                            </small>
                                        </div>
                                    </div>

                                    <hr className="my-3" />

                                    {/* Total Amount */}
                                    <div className="d-flex justify-content-between mb-3">
                                        <strong className="h5">Total Amount</strong>
                                        <strong className="h5 text-primary">₹{orderSummary.totalDiscountPrice?.toFixed(2) || '0.00'}</strong>
                                    </div>

                                    {/* Savings message */}
                                    <div className="mb-3">
                                        <div className="alert alert-success py-2">
                                            <small>
                                                <strong>🎊 You're saving ₹{orderSummary.totalDiscount?.toFixed(2) || '0.00'} on this order!</strong>
                                            </small>
                                        </div>
                                    </div>

                                    {/* Payment Button */}
                                    <button
                                        type="button"
                                        className="btn btn-primary btn-lg w-100"
                                        onClick={handlePaymentClick}
                                        disabled={processingPayment || !selectedAddressId}
                                    >
                                        {processingPayment ? (
                                            <>
                                                <Loader size={20} className="me-2 spinner-border spinner-border-sm" />
                                                Processing Order...
                                            </>
                                        ) : (
                                            <>
                                                <CreditCard size={20} className="me-2" />
                                                Proceed to Pay ₹{orderSummary.totalDiscountPrice?.toFixed(2) || '0.00'}
                                            </>
                                        )}
                                    </button>

                                    {!selectedAddressId && (
                                        <div className="mt-2">
                                            <small className="text-danger">
                                                Please select a delivery address to continue
                                            </small>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Payment Modal */}
            <PaymentModal />
            {showPaymentModal && <div className="modal-backdrop fade show"></div>}
        </div>
    );
}