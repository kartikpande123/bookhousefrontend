import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Book,
  HelpCircle,
  Heart,
  ShoppingCart,
  User,
  Menu,
  X,
  ChevronDown,
  Search,
  Sparkles
} from 'lucide-react';
import logo from "../images/logo-1.png"
import API_BASE_URL from './ApiConfig';
import "./Header.css"

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileBooksOpen, setIsMobileBooksOpen] = useState(false);
  const [mobileExpandedCategory, setMobileExpandedCategory] = useState(null);
  const [bookCategories, setBookCategories] = useState([]);
  const [hoveredCategory, setHoveredCategory] = useState(null);
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [isUserLoggedIn, setIsUserLoggedIn] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('disconnected'); // 'connected', 'connecting', 'disconnected', 'error'

  const navigate = useNavigate();
  const eventSourceRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 5;
  const reconnectDelay = 3000; // 3 seconds

  // SSE Connection Management
  const connectToSSE = () => {
    const userPhone = localStorage.getItem('userPhone');

    if (!userPhone) {
      setIsUserLoggedIn(false);
      setCartCount(0);
      setWishlistCount(0);
      setConnectionStatus('disconnected');
      return;
    }

    // Close existing connection if any
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    setConnectionStatus('connecting');

    try {
      const eventSource = new EventSource(`${API_BASE_URL}/api/users?phone=${userPhone}`);
      eventSourceRef.current = eventSource;

      eventSource.onopen = () => {
        console.log('SSE connection established');
        setConnectionStatus('connected');
        reconnectAttempts.current = 0;
      };

      eventSource.addEventListener('user-found', (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log('User data received via SSE:', data);

          if (data.success && data.data) {
            setIsUserLoggedIn(true);

            // Extract cart and wishlist counts from user data
            const userData = data.data;

            // Count cart items
            const cartItems = userData.cart || {};
            const cartItemCount = Object.keys(cartItems).length;
            setCartCount(cartItemCount);

            // Count wishlist items
            const wishlistItems = userData.wishlist || {};
            const wishlistItemCount = Object.keys(wishlistItems).length;
            setWishlistCount(wishlistItemCount);

            console.log('Real-time counts updated:', {
              cartCount: cartItemCount,
              wishlistCount: wishlistItemCount
            });
          }
        } catch (error) {
          console.error('Error parsing SSE user data:', error);
        }
      });

      eventSource.addEventListener('not-found', (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log('User not found via SSE:', data);

          setIsUserLoggedIn(false);
          setCartCount(0);
          setWishlistCount(0);
        } catch (error) {
          console.error('Error parsing SSE not-found data:', error);
        }
      });

      eventSource.addEventListener('error', (event) => {
        try {
          const data = JSON.parse(event.data);
          console.error('SSE error event:', data);
          setConnectionStatus('error');
        } catch (error) {
          console.error('Error parsing SSE error data:', error);
        }
      });

      eventSource.onerror = (error) => {
        console.error('SSE connection error:', error);
        setConnectionStatus('error');
        eventSource.close();

        // Attempt to reconnect with exponential backoff
        if (reconnectAttempts.current < maxReconnectAttempts) {
          reconnectAttempts.current++;
          const delay = reconnectDelay * Math.pow(2, reconnectAttempts.current - 1);

          console.log(`Attempting to reconnect in ${delay}ms (attempt ${reconnectAttempts.current}/${maxReconnectAttempts})`);

          reconnectTimeoutRef.current = setTimeout(() => {
            connectToSSE();
          }, delay);
        } else {
          console.error('Max reconnection attempts reached');
          setConnectionStatus('disconnected');
        }
      };

    } catch (error) {
      console.error('Error creating SSE connection:', error);
      setConnectionStatus('error');
    }
  };

  // Initialize SSE connection
  useEffect(() => {
    connectToSSE();

    // Cleanup on unmount
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, []);

  // Listen for storage changes (when user logs in/out in another tab)
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'userPhone') {
        // Reconnect SSE when user phone changes
        connectToSSE();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Fetch books and extract categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/books`);
        const data = await response.json();

        if (data.success && data.data) {
          // Extract unique categories with their subcategories
          const categoryMap = {};

          data.data.forEach(book => {
            const { category, subCategory, subCategory2 } = book.category;

            // Always create category entry even if no subcategory
            if (!categoryMap[category]) {
              categoryMap[category] = {
                name: category,
                subCategories: new Set()
              };
            }

            // Add subcategory only if it exists
            if (subCategory && subCategory.trim()) {
              categoryMap[category].subCategories.add(subCategory);
            }

            // Add subCategory2 if it exists and is different from subCategory
            if (subCategory2 && subCategory2.trim() && subCategory2 !== subCategory) {
              categoryMap[category].subCategories.add(subCategory2);
            }
          });

          // Convert to array format and sort
          const categories = Object.values(categoryMap)
            .map(cat => ({
              name: cat.name,
              subCategories: Array.from(cat.subCategories).sort()
            }))
            .sort((a, b) => a.name.localeCompare(b.name));

          console.log('Extracted categories:', categories);
          setBookCategories(categories);
        }
      } catch (error) {
        console.error('Error fetching categories:', error);
      }
    };

    fetchCategories();
  }, []);

  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      const mobileMenuElement = document.querySelector('.mobile-menu');
      const mobileToggleElement = document.querySelector('.mobile-toggle');

      if (mobileMenuElement && mobileToggleElement) {
        const isClickInsideMenu = mobileMenuElement.contains(event.target);
        const isClickOnToggle = mobileToggleElement.contains(event.target);

        if (!isClickInsideMenu && !isClickOnToggle) {
          setIsMenuOpen(false);
          setIsMobileBooksOpen(false);
          setMobileExpandedCategory(null);
        }
      }
    };

    if (isMenuOpen) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [isMenuOpen]);

  // Force refresh SSE connection (utility function)
  const refreshUserData = () => {
    console.log('Manually refreshing user data...');
    connectToSSE();
  };

  const headerStyle = {
    background: 'linear-gradient(135deg, #764ba2  0%, #667eea  100%)',
    boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
    position: 'sticky',
    top: 0,
    zIndex: 1000,
    backdropFilter: 'blur(20px)',
    borderBottom: '1px solid rgba(255,255,255,0.1)'
  };

  const logoStyle = {
    color: '#FFD700',
    fontWeight: '800',
    fontSize: '1.5rem',
    textShadow: '0 2px 8px rgba(0,0,0,0.3), 0 0 20px rgba(255,215,0,0.5)',
    filter: 'drop-shadow(0 0 8px rgba(255,215,0,0.8))',
    lineHeight: '1.2'
  };

  const navItemStyle = {
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    padding: '10px 16px',
    borderRadius: '10px',
    position: 'relative',
    border: 'none',
    background: 'transparent',
    color: 'rgba(255,255,255,0.9)',
    fontSize: '16px',
    fontWeight: '500',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    cursor: 'pointer',
    overflow: 'hidden',
    whiteSpace: 'nowrap'
  };

  const authButtonStyle = {
    login: {
      background: 'linear-gradient(45deg, #FF6B6B, #FF8E8E)',
      border: 'none',
      borderRadius: '10px',
      padding: '8px 18px',
      color: 'white',
      fontWeight: '600',
      fontSize: '0.85rem',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      boxShadow: '0 4px 15px rgba(255, 107, 107, 0.3)',
      position: 'relative',
      overflow: 'hidden',
      display: 'flex',
      alignItems: 'center',
      gap: '6px'
    }
  };

  const badgeStyle = {
    position: 'absolute',
    top: '4px',
    right: '4px',
    background: 'linear-gradient(45deg, #FF6B6B, #FF8E8E)',
    color: 'white',
    borderRadius: '50%',
    width: '16px',
    height: '16px',
    fontSize: '9px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    border: '2px solid white',
    animation: 'pulse 2s infinite'
  };

  const connectionIndicatorStyle = {
    position: 'absolute',
    top: '2px',
    right: '2px',
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: connectionStatus === 'connected' ? '#4CAF50' :
      connectionStatus === 'connecting' ? '#FFC107' :
        connectionStatus === 'error' ? '#F44336' : '#9E9E9E',
    zIndex: 10
  };

  const dropdownStyle = {
    background: 'rgba(255,255,255,0.98)',
    backdropFilter: 'blur(20px)',
    border: 'none',
    borderRadius: '12px',
    boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
    padding: '8px',
    marginTop: '2px',
    minWidth: '280px',
    position: 'absolute',
    top: '100%',
    left: '0',
    width: 'auto'
  };

  const subCategoryStyle = {
    background: 'rgba(255,255,255,0.95)',
    backdropFilter: 'blur(20px)',
    border: 'none',
    borderRadius: '8px',
    boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
    padding: '8px',
    marginTop: '-8px',
    width: 'auto',
    minWidth: '200px',
    position: 'absolute',
    top: '0',
    left: '100%',
    marginLeft: '2px',
    maxHeight: 'none'
  };

  const handleCategoryClick = (categoryName) => {
    navigate(`/books?category=${encodeURIComponent(categoryName)}`);
    setIsDropdownOpen(false);
  };

  const handleSubCategoryClick = (categoryName, subCategoryName) => {
    navigate(`/books?category=${encodeURIComponent(categoryName)}&subCategory=${encodeURIComponent(subCategoryName)}`);
    setIsDropdownOpen(false);
  };

  const toggleMobileBooksDropdown = (e) => {
    e.stopPropagation();
    setIsMobileBooksOpen(!isMobileBooksOpen);
    setMobileExpandedCategory(null);
  };

  const toggleMobileCategory = (categoryName, e) => {
    e.stopPropagation();
    setMobileExpandedCategory(mobileExpandedCategory === categoryName ? null : categoryName);
  };

  const toggleMobileMenu = (e) => {
    e.stopPropagation();
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <>
      <header style={headerStyle}>
        {/* Main Header */}
        <div className="container-fluid px-4">
          <nav className="navbar navbar-expand-lg navbar-dark py-3">
            <div className="w-100 d-flex align-items-center justify-content-between">
              {/* Logo */}
              <div className="navbar-brand d-flex align-items-center logo-container me-5">
                <div className="logo-wrapper">
                  <div className="logo-placeholder">
                    <img src={logo} alt='logo' height={60} width={60} />
                  </div>
                </div>
                <div className="ms-3">
                  <div style={logoStyle}>Venkateshwara</div>
                  <small className="text-white-100 fw-light" style={{ fontSize: '1rem' }}>Online Book House</small>
                </div>
              </div>

              {/* Desktop Navigation */}
              <div className="d-none d-lg-flex align-items-center flex-grow-1 justify-content-center">
                <div className="d-flex align-items-center gap-1">
                  {/* Books Dropdown */}
                  <div className="dropdown position-relative dropdown-wrapper">
                    <button
                      className="nav-item-btn"
                      style={navItemStyle}
                      onMouseEnter={() => setIsDropdownOpen(true)}
                      onMouseLeave={() => setIsDropdownOpen(false)}
                    >
                      <Book size={16} />
                      Books
                      <ChevronDown size={12} />
                    </button>

                    {/* Invisible hover bridge */}
                    <div
                      className="dropdown-bridge"
                      style={{
                        position: 'absolute',
                        top: '100%',
                        left: '0',
                        right: '0',
                        height: '2px',
                        background: 'transparent',
                        zIndex: 1001
                      }}
                      onMouseEnter={() => setIsDropdownOpen(true)}
                      onMouseLeave={() => setIsDropdownOpen(false)}
                    />

                    {isDropdownOpen && (
                      <div
                        className="dropdown-menu show dropdown-custom"
                        style={dropdownStyle}
                        onMouseEnter={() => setIsDropdownOpen(true)}
                        onMouseLeave={() => setIsDropdownOpen(false)}
                      >
                        {bookCategories.map((category, index) => (
                          <div key={index} className="position-relative category-item">
                            <a
                              className="dropdown-item dropdown-item-custom d-flex justify-content-between align-items-center"
                              href="#"
                              style={{
                                padding: '8px 12px',
                                borderRadius: '6px',
                                transition: 'all 0.2s ease',
                                color: '#333',
                                textDecoration: 'none',
                                fontSize: '14px'
                              }}
                              onClick={(e) => {
                                e.preventDefault();
                                handleCategoryClick(category.name);
                              }}
                              onMouseEnter={() => setHoveredCategory(category.name)}
                              onMouseLeave={() => setHoveredCategory(null)}
                            >
                              {category.name}
                              {category.subCategories.length > 0 && <ChevronDown size={12} style={{ transform: 'rotate(-90deg)' }} />}
                            </a>

                            {/* Invisible hover bridge for subcategories */}
                            {category.subCategories.length > 0 && (
                              <div
                                className="subcategory-bridge"
                                style={{
                                  position: 'absolute',
                                  top: '0',
                                  left: '100%',
                                  width: '2px',
                                  height: '100%',
                                  background: 'transparent',
                                  zIndex: 1001
                                }}
                                onMouseEnter={() => setHoveredCategory(category.name)}
                                onMouseLeave={() => setHoveredCategory(null)}
                              />
                            )}

                            {hoveredCategory === category.name && category.subCategories.length > 0 && (
                              <div
                                className="dropdown-menu show subcategory-dropdown"
                                style={subCategoryStyle}
                                onMouseEnter={() => setHoveredCategory(category.name)}
                                onMouseLeave={() => setHoveredCategory(null)}
                              >
                                {category.subCategories.map((subCategory, subIndex) => (
                                  <a
                                    key={subIndex}
                                    className="dropdown-item dropdown-item-custom subcategory-item"
                                    href="#"
                                    style={{
                                      padding: '6px 12px',
                                      borderRadius: '4px',
                                      transition: 'all 0.2s ease',
                                      color: '#555',
                                      textDecoration: 'none',
                                      fontSize: '13px'
                                    }}
                                    onClick={(e) => {
                                      e.preventDefault();
                                      handleSubCategoryClick(category.name, subCategory);
                                    }}
                                  >
                                    {subCategory}
                                  </a>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* New Arrivals */}
                  <button className="nav-item-btn" style={navItemStyle}
                    onClick={() => navigate("/newarrival")}>
                    <Sparkles size={16} />
                    New Arrivals
                  </button>

                  {/* Help */}
                  <button className="nav-item-btn" style={navItemStyle}
                    onClick={() => navigate("/help")}>
                    <HelpCircle size={16} />
                    Help
                  </button>

                  {/* Account */}
                  <button className="nav-item-btn" style={navItemStyle}>
                    <User size={16} />
                    Account
                  </button>

                  {/* Wishlist with real-time count */}
                  <button className="nav-item-btn position-relative" style={navItemStyle}
                  onClick={() => navigate("/wishlist")}>
                    <Heart size={16} />
                    Wishlist
                    {wishlistCount > 0 && <span style={badgeStyle}>{wishlistCount}</span>}
                  </button>

                  {/* Cart with real-time count */}
                  <button className="nav-item-btn position-relative" style={navItemStyle}
                  onClick={() => navigate("/cart")}>
                    <ShoppingCart size={16} />
                    Cart
                    {cartCount > 0 && <span style={badgeStyle}>{cartCount}</span>}
                  </button>
                </div>
              </div>

              {/* Auth Buttons */}
              <div className="d-none d-lg-flex align-items-center gap-2">
                <button
                  className="auth-btn login-btn"
                  style={authButtonStyle.login}
                  onClick={() => navigate("/login")}
                >
                  <User size={14} />
                  Login / Signup
                </button>
              </div>


              {/* Mobile Menu Toggle */}
              <button
                className="navbar-toggler border-0 d-lg-none mobile-toggle"
                onClick={toggleMobileMenu}
              >
                {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </nav>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="d-lg-none mobile-menu" onClick={(e) => e.stopPropagation()}>
            <div className="container py-3">
              <div className="row">
                <div className="col-12">
                  <div className="d-flex flex-column gap-2">
                    {/* Connection Status Indicator for Mobile */}
                    <div className="mb-2 p-2 rounded" style={{
                      background: 'rgba(255,255,255,0.1)',
                      fontSize: '12px',
                      color: 'rgba(255,255,255,0.8)',
                      textAlign: 'center'
                    }}>
                      Status: {connectionStatus}
                      {connectionStatus === 'connected' && ' ✓'}
                      {connectionStatus === 'connecting' && ' ⟳'}
                      {connectionStatus === 'error' && ' ✗'}
                    </div>

                    {/* Mobile Books Dropdown */}
                    <div className="mobile-books-section">
                      <button
                        className="mobile-nav-item w-100 d-flex justify-content-between align-items-center"
                        style={{
                          background: 'rgba(255,255,255,0.1)',
                          border: 'none',
                          borderRadius: '8px',
                          padding: '12px 16px',
                          color: 'white',
                          fontSize: '16px',
                          fontWeight: '500'
                        }}
                        onClick={toggleMobileBooksDropdown}
                      >
                        <div className="d-flex align-items-center gap-3">
                          <Book size={20} />
                          Books
                        </div>
                        <ChevronDown
                          size={16}
                          style={{
                            transform: isMobileBooksOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                            transition: 'transform 0.3s ease'
                          }}
                        />
                      </button>

                      {/* Mobile Books Dropdown Content */}
                      {isMobileBooksOpen && (
                        <div className="mobile-books-dropdown" style={{
                          background: 'rgba(255,255,255,0.05)',
                          borderRadius: '8px',
                          marginTop: '8px',
                          padding: '8px'
                        }}>
                          {bookCategories.map((category, index) => (
                            <div key={index} className="mobile-category-item">
                              <button
                                className="mobile-category-btn w-100 d-flex justify-content-between align-items-center"
                                style={{
                                  background: 'transparent',
                                  border: 'none',
                                  borderRadius: '6px',
                                  padding: '10px 12px',
                                  color: 'rgba(255,255,255,0.9)',
                                  fontSize: '14px',
                                  fontWeight: '400'
                                }}
                                onClick={(e) => {
                                  if (category.subCategories.length > 0) {
                                    toggleMobileCategory(category.name, e);
                                  } else {
                                    handleCategoryClick(category.name);
                                  }
                                }}
                              >
                                <span>{category.name}</span>
                                {category.subCategories.length > 0 && (
                                  <ChevronDown
                                    size={14}
                                    style={{
                                      transform: mobileExpandedCategory === category.name ? 'rotate(180deg)' : 'rotate(0deg)',
                                      transition: 'transform 0.3s ease'
                                    }}
                                  />
                                )}
                              </button>

                              {/* Mobile Subcategories */}
                              {mobileExpandedCategory === category.name && category.subCategories.length > 0 && (
                                <div className="mobile-subcategories" style={{
                                  background: 'rgba(255,255,255,0.05)',
                                  borderRadius: '6px',
                                  marginTop: '4px',
                                  padding: '4px'
                                }}>
                                  {category.subCategories.map((subCategory, subIndex) => (
                                    <button
                                      key={subIndex}
                                      className="mobile-subcategory-btn w-100"
                                      style={{
                                        background: 'transparent',
                                        border: 'none',
                                        borderRadius: '4px',
                                        padding: '8px 16px',
                                        color: 'rgba(255,255,255,0.8)',
                                        fontSize: '13px',
                                        fontWeight: '400',
                                        textAlign: 'left'
                                      }}
                                      onClick={() => handleSubCategoryClick(category.name, subCategory)}
                                    >
                                      {subCategory}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Other Mobile Nav Items */}
                    <button className="mobile-nav-item" style={{
                      background: 'rgba(255,255,255,0.1)',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '12px 16px',
                      color: 'white',
                      fontSize: '16px',
                      fontWeight: '500',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px'
                    }}
                      onClick={() => navigate("/newarrival")}>
                      <Sparkles size={20} />
                      New Arrivals
                    </button>

                    <button className="mobile-nav-item" style={{
                      background: 'rgba(255,255,255,0.1)',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '12px 16px',
                      color: 'white',
                      fontSize: '16px',
                      fontWeight: '500',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px'
                    }}
                      onClick={() => navigate("/help")}>
                      <HelpCircle size={20} />
                      Help
                    </button>

                    <button className="mobile-nav-item" style={{
                      background: 'rgba(255,255,255,0.1)',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '12px 16px',
                      color: 'white',
                      fontSize: '16px',
                      fontWeight: '500',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px'
                    }}>
                      <User size={20} />
                      Account
                    </button>
                    <button className="mobile-nav-item position-relative" style={{
                      background: 'rgba(255,255,255,0.1)',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '12px 16px',
                      color: 'white',
                      fontSize: '16px',
                      fontWeight: '500',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px'
                    }}>
                      <Heart size={20} />
                      Wishlist
                      {wishlistCount > 0 && (
                        <span className="mobile-badge" style={{
                          position: 'absolute',
                          top: '6px',
                          right: '6px',
                          background: 'linear-gradient(45deg, #FF6B6B, #FF8E8E)',
                          color: 'white',
                          borderRadius: '50%',
                          width: '18px',
                          height: '18px',
                          fontSize: '10px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 'bold'
                        }}
                        onClick={() => navigate("/wwishlist")}
                        >{wishlistCount}</span>
                      )}
                    </button>
                    <button className="mobile-nav-item position-relative" style={{
                      background: 'rgba(255,255,255,0.1)',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '12px 16px',
                      color: 'white',
                      fontSize: '16px',
                      fontWeight: '500',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px'
                    }}
                    onClick={() => navigate("cart")}
                    >
                      <ShoppingCart size={20} />
                      Cart
                      {cartCount > 0 && (
                        <span className="mobile-badge" style={{
                          position: 'absolute',
                          top: '6px',
                          right: '6px',
                          background: 'linear-gradient(45deg, #FF6B6B, #FF8E8E)',
                          color: 'white',
                          borderRadius: '50%',
                          width: '18px',
                          height: '18px',
                          fontSize: '10px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 'bold'
                        }}>{cartCount}</span>
                      )}
                    </button>

                    {/* Mobile Auth Button - Improved */}
                    <div className="mobile-auth-section mt-3 pt-3 border-top border-light border-opacity-25">
                      <button className="mobile-auth-btn w-100 d-flex align-items-center justify-content-center gap-2" style={{
                        background: 'linear-gradient(45deg, #FF6B6B, #FF8E8E)',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '12px 16px',
                        color: 'white',
                        fontSize: '16px',
                        fontWeight: '600'
                      }}
                        onClick={() => navigate("/login")}>
                        <User size={16} />
                        Login / Signup
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Bootstrap CSS */}
      <link
        href="https://cdnjs.cloudflare.com/ajax/libs/bootstrap/5.3.0/css/bootstrap.min.css"
        rel="stylesheet"
      />
    </>
  );
};

export default Header;