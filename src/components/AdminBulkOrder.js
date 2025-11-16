import React, { useState, useEffect } from 'react';
import { Clock, User, Phone, Mail, MapPin, FileText, CheckCircle, XCircle, Inbox, RefreshCw, AlertCircle } from 'lucide-react';
import API_BASE_URL from './ApiConfig';

const AdminBulkOrderPage = () => {
  const [bulkOrders, setBulkOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('inbox');
  const [refreshing, setRefreshing] = useState(false);
  const [updatingOrders, setUpdatingOrders] = useState(new Set());

  // API call to fetch bulk orders
  const fetchBulkOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`${API_BASE_URL}/api/bulkorders`);
      const data = await response.json();
      
      if (response.ok) {
        // Convert Firebase object to array
        const ordersArray = data.bulkorders ? Object.keys(data.bulkorders).map(key => ({
          id: key,
          ...data.bulkorders[key]
        })) : [];
        
        setBulkOrders(ordersArray);
      } else {
        throw new Error(data.message || 'Failed to fetch bulk orders');
      }
    } catch (err) {
      setError(err.message);
      console.error('Error fetching bulk orders:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchBulkOrders();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchBulkOrders();
  };

  // Updated handleStatusChange function to update database
  const handleStatusChange = async (orderId, status) => {
    try {
      // Add to updating set
      setUpdatingOrders(prev => new Set(prev).add(orderId));

      // Call the API to update status in database
      const response = await fetch(`${API_BASE_URL}/api/bulkorders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update order status in database');
      }

      // Update the bulk orders list with the updated order from database
      setBulkOrders(prev => prev.map(order => 
        order.id === orderId 
          ? { ...order, status: status }
          : order
      ));

      console.log('Database updated successfully:', data);

    } catch (error) {
      console.error('Error updating order status in database:', error);
      
      // Show error message
      setError(`Failed to update database: ${error.message}`);
      
      // Clear error after 5 seconds
      setTimeout(() => setError(null), 5000);
    } finally {
      // Remove from updating set
      setUpdatingOrders(prev => {
        const newSet = new Set(prev);
        newSet.delete(orderId);
        return newSet;
      });
    }
  };

  // Alternative function using PATCH endpoint
  const handleStatusChangeWithPatch = async (orderId, status) => {
    try {
      setUpdatingOrders(prev => new Set(prev).add(orderId));

      const response = await fetch(`${API_BASE_URL}/api/bulkorders/${orderId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update order status in database');
      }

      // Update orders list with data from database
      setBulkOrders(prev => prev.map(order => 
        order.id === orderId 
          ? { ...order, status: status }
          : order
      ));

      console.log('Database updated via PATCH:', data);

    } catch (error) {
      console.error('Database update error:', error);
      setError(`Database update failed: ${error.message}`);
      setTimeout(() => setError(null), 5000);
    } finally {
      setUpdatingOrders(prev => {
        const newSet = new Set(prev);
        newSet.delete(orderId);
        return newSet;
      });
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    return new Date(timestamp).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Updated filtering logic to use database status
  const getFilteredOrders = () => {
    return bulkOrders.filter(order => {
      const dbStatus = order.status || 'inbox'; // Default to inbox if no status
      switch (activeTab) {
        case 'inbox':
          return dbStatus === 'inbox' || !order.status;
        case 'attended':
          return dbStatus === 'attended';
        case 'rejected':
          return dbStatus === 'rejected';
        default:
          return true;
      }
    });
  };

  // Updated tab count to use database status
  const getTabCount = (tab) => {
    return bulkOrders.filter(order => {
      const dbStatus = order.status || 'inbox'; // Default to inbox if no status
      switch (tab) {
        case 'inbox':
          return dbStatus === 'inbox' || !order.status;
        case 'attended':
          return dbStatus === 'attended';
        case 'rejected':
          return dbStatus === 'rejected';
        default:
          return 0;
      }
    }).length;
  };

  const styles = {
    container: {
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
    },
    header: {
      background: 'linear-gradient(135deg, #d97706 0%, #b45309 50%, #92400e 100%)',
      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
      borderBottom: '4px solid #f59e0b',
      padding: '1.5rem 2rem'
    },
    headerContent: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      maxWidth: '100%'
    },
    headerLeft: {
      display: 'flex',
      alignItems: 'center'
    },
    headerIcon: {
      background: 'rgba(255, 255, 255, 0.2)',
      padding: '12px',
      borderRadius: '12px',
      marginRight: '1rem',
      backdropFilter: 'blur(10px)',
      border: '1px solid rgba(255, 255, 255, 0.1)'
    },
    headerTitle: {
      color: 'white',
      fontSize: '2rem',
      fontWeight: 'bold',
      margin: '0 0 0.25rem 0'
    },
    headerSubtitle: {
      color: 'rgba(255, 255, 255, 0.8)',
      fontSize: '0.875rem',
      margin: 0
    },
    headerRight: {
      display: 'flex',
      alignItems: 'center',
      gap: '1rem'
    },
    refreshButton: {
      background: 'rgba(255, 255, 255, 0.2)',
      border: '1px solid rgba(255, 255, 255, 0.3)',
      color: 'white',
      padding: '0.5rem 1rem',
      borderRadius: '8px',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      fontSize: '0.875rem',
      fontWeight: '600',
      transition: 'all 0.2s ease',
      backdropFilter: 'blur(10px)'
    },
    refreshButtonHover: {
      background: 'rgba(255, 255, 255, 0.3)'
    },
    totalOrdersBadge: {
      background: 'rgba(255, 255, 255, 0.2)',
      color: 'white',
      padding: '0.5rem 1rem',
      borderRadius: '8px',
      border: '1px solid rgba(255, 255, 255, 0.3)',
      fontWeight: '600',
      fontSize: '0.875rem',
      backdropFilter: 'blur(10px)'
    },
    tabsContainer: {
      background: 'white',
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
      borderBottom: '1px solid #e5e7eb',
      padding: '0 2rem'
    },
    tabsList: {
      display: 'flex',
      margin: 0,
      padding: 0,
      listStyle: 'none'
    },
    tab: {
      display: 'flex',
      alignItems: 'center',
      padding: '1rem 1.5rem',
      border: 'none',
      background: 'none',
      cursor: 'pointer',
      fontSize: '0.875rem',
      fontWeight: '600',
      transition: 'all 0.2s ease',
      borderBottom: '2px solid transparent',
      color: '#6b7280'
    },
    tabActive: {
      color: '#d97706',
      borderBottomColor: '#d97706',
      background: 'rgba(217, 119, 6, 0.05)'
    },
    tabBadge: {
      marginLeft: '0.5rem',
      padding: '0.25rem 0.5rem',
      borderRadius: '12px',
      fontSize: '0.75rem',
      fontWeight: 'bold',
      background: '#f3f4f6',
      color: '#374151'
    },
    tabBadgeActive: {
      background: 'rgba(217, 119, 6, 0.1)',
      color: '#d97706'
    },
    contentContainer: {
      padding: '2rem',
      maxWidth: '100%'
    },
    loadingContainer: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '60vh'
    },
    loadingCard: {
      background: 'white',
      padding: '2rem',
      borderRadius: '16px',
      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
      textAlign: 'center',
      border: '1px solid #e5e7eb'
    },
    spinner: {
      width: '48px',
      height: '48px',
      border: '3px solid #f3f4f6',
      borderTop: '3px solid #d97706',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite',
      margin: '0 auto 1rem'
    },
    errorContainer: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '60vh'
    },
    errorCard: {
      background: 'white',
      padding: '2rem',
      borderRadius: '16px',
      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
      textAlign: 'center',
      border: '1px solid #fecaca'
    },
    emptyState: {
      textAlign: 'center',
      padding: '3rem 0'
    },
    emptyStateCard: {
      background: 'white',
      borderRadius: '16px',
      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
      padding: '3rem',
      maxWidth: '600px',
      margin: '0 auto',
      border: '1px solid #e5e7eb'
    },
    emptyStateIcon: {
      background: '#f3f4f6',
      borderRadius: '50%',
      width: '96px',
      height: '96px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      margin: '0 auto 1.5rem'
    },
    orderCard: {
      background: 'white',
      borderRadius: '16px',
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
      border: '1px solid #e5e7eb',
      marginBottom: '1.5rem',
      overflow: 'hidden',
      transition: 'all 0.3s ease'
    },
    orderCardHover: {
      boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
      transform: 'translateY(-2px)',
      borderColor: '#d1d5db'
    },
    orderCardContent: {
      padding: '1.5rem'
    },
    orderCardGrid: {
      display: 'grid',
      gridTemplateColumns: '1fr auto',
      gap: '2rem',
      alignItems: 'start'
    },
    customerHeader: {
      display: 'flex',
      alignItems: 'center',
      marginBottom: '1.5rem',
      paddingBottom: '1rem',
      borderBottom: '1px solid #f3f4f6'
    },
    customerIcon: {
      background: 'linear-gradient(135deg, #d97706 0%, #b45309 100%)',
      borderRadius: '50%',
      padding: '12px',
      marginRight: '1rem',
      boxShadow: '0 4px 12px rgba(217, 119, 6, 0.3)'
    },
    customerName: {
      fontSize: '1.25rem',
      fontWeight: 'bold',
      color: '#1f2937',
      margin: '0 0 0.25rem 0'
    },
    customerTime: {
      display: 'flex',
      alignItems: 'center',
      color: '#6b7280',
      fontSize: '0.875rem'
    },
    contactGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
      gap: '1rem',
      marginBottom: '1.5rem'
    },
    contactCard: {
      display: 'flex',
      alignItems: 'center',
      padding: '1rem',
      background: '#f9fafb',
      borderRadius: '8px',
      border: '1px solid #e5e7eb',
      transition: 'all 0.2s ease'
    },
    contactCardHover: {
      background: '#f3f4f6',
      borderColor: '#d1d5db'
    },
    contactIcon: {
      color: '#d97706',
      marginRight: '0.75rem'
    },
    contactLabel: {
      fontSize: '0.75rem',
      color: '#6b7280',
      fontWeight: '500',
      margin: '0 0 0.25rem 0'
    },
    contactValue: {
      color: '#1f2937',
      fontWeight: '600',
      fontSize: '0.875rem',
      margin: 0
    },
    addressCard: {
      display: 'flex',
      alignItems: 'flex-start',
      padding: '1rem',
      background: '#f9fafb',
      borderRadius: '8px',
      border: '1px solid #e5e7eb',
      marginBottom: '1.5rem'
    },
    addressIcon: {
      color: '#d97706',
      marginRight: '0.75rem',
      marginTop: '0.25rem'
    },
    requirementsContainer: {
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      overflow: 'hidden'
    },
    requirementsHeader: {
      display: 'flex',
      alignItems: 'center',
      padding: '1rem',
      background: '#f9fafb',
      borderBottom: '1px solid #e5e7eb'
    },
    requirementsIcon: {
      color: '#d97706',
      marginRight: '0.5rem'
    },
    requirementsTitle: {
      fontWeight: 'bold',
      color: '#1f2937',
      margin: 0
    },
    requirementsContent: {
      padding: '1rem',
      color: '#4b5563',
      lineHeight: '1.6',
      maxHeight: '120px',
      overflowY: 'auto'
    },
    actionButtons: {
      width: '280px',
      display: 'flex',
      flexDirection: 'column',
      gap: '0.75rem'
    },
    actionButton: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '0.75rem 1rem',
      borderRadius: '8px',
      fontWeight: '600',
      fontSize: '0.875rem',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      border: '2px solid',
      width: '100%',
      position: 'relative'
    },
    actionButtonDisabled: {
      opacity: '0.6',
      cursor: 'not-allowed'
    },
    attendedButton: {
      borderColor: '#10b981',
      color: '#10b981',
      background: 'white'
    },
    attendedButtonActive: {
      borderColor: '#10b981',
      color: 'white',
      background: '#10b981',
      boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)'
    },
    attendedButtonHover: {
      background: '#f0fdf4',
      boxShadow: '0 2px 8px rgba(16, 185, 129, 0.2)'
    },
    rejectedButton: {
      borderColor: '#ef4444',
      color: '#ef4444',
      background: 'white'
    },
    rejectedButtonActive: {
      borderColor: '#ef4444',
      color: 'white',
      background: '#ef4444',
      boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)'
    },
    rejectedButtonHover: {
      background: '#fef2f2',
      boxShadow: '0 2px 8px rgba(239, 68, 68, 0.2)'
    },
    statusFooter: {
      padding: '1rem 1.5rem',
      borderTop: '2px solid'
    },
    statusFooterAttended: {
      background: '#f0fdf4',
      borderTopColor: '#bbf7d0'
    },
    statusFooterRejected: {
      background: '#fef2f2',
      borderTopColor: '#fecaca'
    },
    statusText: {
      display: 'flex',
      alignItems: 'center',
      fontWeight: 'bold'
    },
    statusTextAttended: {
      color: '#16a34a'
    },
    statusTextRejected: {
      color: '#dc2626'
    },
    loadingSpinner: {
      width: '16px',
      height: '16px',
      border: '2px solid transparent',
      borderTop: '2px solid currentColor',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite',
      marginRight: '0.5rem'
    }
  };

  // Add CSS animations
  const styleSheet = `
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    
    @media (max-width: 768px) {
      .order-card-grid {
        grid-template-columns: 1fr !important;
      }
      .action-buttons {
        width: 100% !important;
        margin-top: 1rem;
      }
      .header-content {
        flex-direction: column !important;
        gap: 1rem;
      }
      .contact-grid {
        grid-template-columns: 1fr !important;
      }
    }
  `;

  // Inject styles
  useEffect(() => {
    const styleElement = document.createElement('style');
    styleElement.textContent = styleSheet;
    document.head.appendChild(styleElement);
    return () => document.head.removeChild(styleElement);
  }, []);

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loadingContainer}>
          <div style={styles.loadingCard}>
            <div style={styles.spinner}></div>
            <p style={{color: '#6b7280', fontSize: '1.125rem', fontWeight: '500', margin: 0}}>
              Loading bulk orders...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.container}>
        <div style={styles.errorContainer}>
          <div style={styles.errorCard}>
            <AlertCircle size={48} style={{color: '#ef4444', margin: '0 auto 1rem'}} />
            <p style={{color: '#ef4444', fontSize: '1.125rem', fontWeight: '500', marginBottom: '1rem'}}>
              Error: {error}
            </p>
            <button 
              onClick={handleRefresh}
              style={{
                ...styles.refreshButton,
                background: '#ef4444',
                borderColor: '#ef4444',
                color: 'white'
              }}
            >
              <RefreshCw size={20} style={{marginRight: '0.5rem'}} />
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerContent} className="header-content">
          <div style={styles.headerLeft}>
            <div style={styles.headerIcon}>
              <FileText color="white" size={32} />
            </div>
            <div>
              <h1 style={styles.headerTitle}>Admin Bulk Order Review</h1>
              <p style={styles.headerSubtitle}>Manage and review bulk order requests</p>
            </div>
          </div>
          <div style={styles.headerRight}>
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              style={styles.refreshButton}
              onMouseEnter={(e) => Object.assign(e.target.style, styles.refreshButtonHover)}
              onMouseLeave={(e) => Object.assign(e.target.style, styles.refreshButton)}
            >
              <RefreshCw size={18} style={{marginRight: '0.5rem', animation: refreshing ? 'spin 1s linear infinite' : 'none'}} />
              Refresh
            </button>
            <div style={styles.totalOrdersBadge}>
              Total Orders: {bulkOrders.length}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div style={styles.tabsContainer}>
        <ul style={styles.tabsList}>
          {[
            { key: 'inbox', label: 'Inbox', icon: Inbox },
            { key: 'attended', label: 'Attended', icon: CheckCircle },
            { key: 'rejected', label: 'Rejected', icon: XCircle }
          ].map(tab => (
            <li key={tab.key} style={{listStyle: 'none'}}>
              <button
                onClick={() => setActiveTab(tab.key)}
                style={{
                  ...styles.tab,
                  ...(activeTab === tab.key ? styles.tabActive : {})
                }}
              >
                <tab.icon size={20} style={{marginRight: '0.5rem'}} />
                <span>{tab.label}</span>
                <span style={{
                  ...styles.tabBadge,
                  ...(activeTab === tab.key ? styles.tabBadgeActive : {})
                }}>
                  {getTabCount(tab.key)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Orders List */}
      <div style={styles.contentContainer}>
        {getFilteredOrders().length === 0 ? (
          <div style={styles.emptyState}>
            <div style={styles.emptyStateCard}>
              <div style={styles.emptyStateIcon}>
                <Inbox size={48} style={{color: '#9ca3af'}} />
              </div>
              <h3 style={{fontSize: '1.5rem', fontWeight: 'bold', color: '#1f2937', marginBottom: '0.5rem'}}>
                No orders found
              </h3>
              <p style={{color: '#6b7280', fontSize: '1.125rem', margin: 0}}>
                No orders found in the {activeTab} section
              </p>
            </div>
          </div>
        ) : (
          <div>
            {getFilteredOrders().map((order) => {
              const currentStatus = order.status || 'inbox';
              const isUpdating = updatingOrders.has(order.id);
              
              return (
                <div
                  key={order.id}
                  style={styles.orderCard}
                  onMouseEnter={(e) => Object.assign(e.currentTarget.style, styles.orderCardHover)}
                  onMouseLeave={(e) => Object.assign(e.currentTarget.style, styles.orderCard)}
                >
                  <div style={styles.orderCardContent}>
                    <div style={styles.orderCardGrid} className="order-card-grid">
                      <div>
                        {/* Customer Info Header */}
                        <div style={styles.customerHeader}>
                          <div style={styles.customerIcon}>
                            <User size={24} color="white" />
                          </div>
                          <div>
                            <h3 style={styles.customerName}>{order.name}</h3>
                            <div style={styles.customerTime}>
                              <Clock size={16} style={{marginRight: '0.25rem'}} />
                              <span>{formatDate(order.submittedAt)}</span>
                            </div>
                          </div>
                        </div>

                        {/* Contact Details */}
                        <div style={styles.contactGrid} className="contact-grid">
                          <div
                            style={styles.contactCard}
                            onMouseEnter={(e) => Object.assign(e.currentTarget.style, styles.contactCardHover)}
                            onMouseLeave={(e) => Object.assign(e.currentTarget.style, styles.contactCard)}
                          >
                            <Phone size={18} style={styles.contactIcon} />
                            <div>
                              <p style={styles.contactLabel}>Phone</p>
                              <p style={styles.contactValue}>{order.phone}</p>
                            </div>
                          </div>
                          {order.email && (
                            <div
                              style={styles.contactCard}
                              onMouseEnter={(e) => Object.assign(e.currentTarget.style, styles.contactCardHover)}
                              onMouseLeave={(e) => Object.assign(e.currentTarget.style, styles.contactCard)}
                            >
                              <Mail size={18} style={styles.contactIcon} />
                              <div>
                                <p style={styles.contactLabel}>Email</p>
                                <p style={styles.contactValue}>{order.email}</p>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Address */}
                        <div style={styles.addressCard}>
                          <MapPin size={18} style={styles.addressIcon} />
                          <div>
                            <p style={styles.contactLabel}>Address</p>
                            <p style={styles.contactValue}>{order.address}</p>
                            <p style={{...styles.contactValue, color: '#6b7280', marginTop: '0.25rem'}}>
                              PIN: {order.pincode}
                            </p>
                          </div>
                        </div>

                        {/* Requirements */}
                        <div style={styles.requirementsContainer}>
                          <div style={styles.requirementsHeader}>
                            <FileText size={18} style={styles.requirementsIcon} />
                            <h4 style={styles.requirementsTitle}>Requirements</h4>
                          </div>
                          <div style={styles.requirementsContent}>
                            {order.requirements || 'No requirements specified'}
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div style={styles.actionButtons} className="action-buttons">
                        <button
                          onClick={() => handleStatusChange(order.id, 'attended')}
                          disabled={isUpdating}
                          style={{
                            ...styles.actionButton,
                            ...(currentStatus === 'attended' ? styles.attendedButtonActive : styles.attendedButton),
                            ...(isUpdating ? styles.actionButtonDisabled : {})
                          }}
                          onMouseEnter={(e) => {
                            if (currentStatus !== 'attended' && !isUpdating) {
                              Object.assign(e.target.style, styles.attendedButtonHover);
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (currentStatus !== 'attended' && !isUpdating) {
                              Object.assign(e.target.style, styles.attendedButton);
                            }
                          }}
                          >
                          {isUpdating && <div style={styles.loadingSpinner}></div>}
                          <CheckCircle size={18} style={{marginRight: '0.5rem'}} />
                          {currentStatus === 'attended' ? 'Attended' : 'Mark as Attended'}
                        </button>

                        <button
                          onClick={() => handleStatusChange(order.id, 'rejected')}
                          disabled={isUpdating}
                          style={{
                            ...styles.actionButton,
                            ...(currentStatus === 'rejected' ? styles.rejectedButtonActive : styles.rejectedButton),
                            ...(isUpdating ? styles.actionButtonDisabled : {})
                          }}
                          onMouseEnter={(e) => {
                            if (currentStatus !== 'rejected' && !isUpdating) {
                              Object.assign(e.target.style, styles.rejectedButtonHover);
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (currentStatus !== 'rejected' && !isUpdating) {
                              Object.assign(e.target.style, styles.rejectedButton);
                            }
                          }}
                        >
                          {isUpdating && <div style={styles.loadingSpinner}></div>}
                          <XCircle size={18} style={{marginRight: '0.5rem'}} />
                          {currentStatus === 'rejected' ? 'Rejected' : 'Mark as Rejected'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Status Footer */}
                  {currentStatus !== 'inbox' && (
                    <div style={{
                      ...styles.statusFooter,
                      ...(currentStatus === 'attended' ? styles.statusFooterAttended : styles.statusFooterRejected)
                    }}>
                      <div style={{
                        ...styles.statusText,
                        ...(currentStatus === 'attended' ? styles.statusTextAttended : styles.statusTextRejected)
                      }}>
                        {currentStatus === 'attended' ? (
                          <>
                            <CheckCircle size={20} style={{marginRight: '0.5rem'}} />
                            Order has been attended
                          </>
                        ) : (
                          <>
                            <XCircle size={20} style={{marginRight: '0.5rem'}} />
                            Order has been rejected
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminBulkOrderPage;