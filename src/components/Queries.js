import React, { useState, useEffect } from 'react';
import { Calendar, Phone, Mail, Package, User, Image, CheckCircle, XCircle, Clock, AlertCircle, Search } from 'lucide-react';
import API_BASE_URL from './ApiConfig'

const HelpRequestsComponent = () => {
  const [helpRequests, setHelpRequests] = useState([]);
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [fullscreenImage, setFullscreenImage] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'pending', 'resolved', 'rejected'

  useEffect(() => {
    fetchHelpRequests();
  }, []);

  useEffect(() => {
    filterRequests();
  }, [helpRequests, searchQuery, statusFilter]);

  const fetchHelpRequests = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/help-requests`);
      const result = await response.json();
      
      if (result.success) {
        // Sort requests: pending first, then by creation date (newest first)
        const sortedRequests = result.data.sort((a, b) => {
          // First priority: pending status
          if (a.status === 'pending' && b.status !== 'pending') return -1;
          if (a.status !== 'pending' && b.status === 'pending') return 1;
          
          // Second priority: creation date (newest first)
          return new Date(b.createdAt) - new Date(a.createdAt);
        });
        
        setHelpRequests(sortedRequests);
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('Failed to fetch help requests');
      console.error('Error fetching help requests:', err);
    } finally {
      setLoading(false);
    }
  };

  const filterRequests = () => {
    let filtered = helpRequests;

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(request => request.status === statusFilter);
    }

    // Apply search filter
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(request =>
        request.name.toLowerCase().includes(query) ||
        request.phone.toLowerCase().includes(query) ||
        (request.orderId && request.orderId.toLowerCase().includes(query))
      );
    }

    setFilteredRequests(filtered);
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      setUpdatingStatus(id); // Show loading state for this specific request
      
      // Make API call to update status
      const response = await fetch(`${API_BASE_URL}/api/help-requests/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      
      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.message || 'Failed to update status');
      }
      
      // Update local state after successful API call
      setHelpRequests(prev => {
        const updated = prev.map(req => 
          req.id === id ? { 
            ...req, 
            status, 
            updatedAt: new Date().toISOString() 
          } : req
        );
        
        // Re-sort the array to move resolved/rejected items to bottom
        return updated.sort((a, b) => {
          // First priority: pending status
          if (a.status === 'pending' && b.status !== 'pending') return -1;
          if (a.status !== 'pending' && b.status === 'pending') return 1;
          
          // Second priority: creation date (newest first)
          return new Date(b.createdAt) - new Date(a.createdAt);
        });
      });
      
    } catch (err) {
      console.error('Error updating status:', err);
      setError(`Failed to update status: ${err.message}`);
      // Optionally show a toast notification or alert
      alert(`Failed to update status: ${err.message}`);
    } finally {
      setUpdatingStatus(null); // Clear loading state
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'pending':
        return 'badge bg-warning text-dark';
      case 'resolved':
        return 'badge bg-success';
      case 'rejected':
        return 'badge bg-danger';
      default:
        return 'badge bg-secondary';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return <Clock size={16} />;
      case 'resolved':
        return <CheckCircle size={16} />;
      case 'rejected':
        return <XCircle size={16} />;
      default:
        return <AlertCircle size={16} />;
    }
  };

  const headerStyle = {
    background: 'linear-gradient(135deg, #8B4513 0%, #D2691E 50%, #FF8C00 100%)',
    color: 'white',
    padding: '2rem 0',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
  };

  const cardHeaderStyle = {
    background: 'linear-gradient(135deg, #8B4513 0%, #D2691E 50%, #FF8C00 100%)',
    color: 'white',
    padding: '1.5rem'
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
        <div className="text-center">
          <div className="spinner-border text-warning" role="status" style={{ width: '3rem', height: '3rem' }}>
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3 text-muted">Loading help requests...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
        <div className="text-center">
          <AlertCircle size={48} className="text-danger mb-3" />
          <h5 className="text-danger">{error}</h5>
          <button 
            onClick={() => {
              setError(null);
              fetchHelpRequests();
            }}
            className="btn btn-warning mt-3"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
      {/* Header */}
      <div style={headerStyle}>
        <div className="container">
          <div className="row">
            <div className="col-12">
              <h1 className="display-4 fw-bold mb-2">Help Requests</h1>
              <p className="lead" style={{ color: '#FFE4B5' }}>
                Manage and respond to customer support requests
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filter Section */}
      <div className="container py-4">
        <div className="row mb-4">
          <div className="col-md-6 mb-3">
            <div className="input-group">
              <span className="input-group-text bg-white border-end-0" style={{height:"38px"}}>
                <Search size={20} className="text-muted"/>
              </span>
              <input
                type="text"
                className="form-control border-start-0"
                placeholder="Search by name, phone, or order ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          <div className="col-md-6 mb-3">
            <div className="d-flex gap-2">
              <button
                onClick={() => setStatusFilter('all')}
                className={`btn ${statusFilter === 'all' ? 'btn-warning' : 'btn-outline-warning'}`}
              >
                All Requests
              </button>
              <button
                onClick={() => setStatusFilter('resolved')}
                className={`btn ${statusFilter === 'resolved' ? 'btn-success' : 'btn-outline-success'} d-flex align-items-center gap-2`}
              >
                <CheckCircle size={16} />
                Resolved
              </button>
              <button
                onClick={() => setStatusFilter('rejected')}
                className={`btn ${statusFilter === 'rejected' ? 'btn-danger' : 'btn-outline-danger'} d-flex align-items-center gap-2`}
              >
                <XCircle size={16} />
                Rejected
              </button>
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="row mb-3">
          <div className="col-12">
            <p className="text-muted mb-0">
              Showing {filteredRequests.length} of {helpRequests.length} requests
              {statusFilter !== 'all' && ` (${statusFilter} only)`}
              {searchQuery && ` matching "${searchQuery}"`}
            </p>
          </div>
        </div>

        {/* Main Content */}
        {filteredRequests.length === 0 ? (
          <div className="text-center py-5">
            <AlertCircle size={64} className="text-muted mb-4" />
            <h3 className="text-muted mb-3">
              {searchQuery || statusFilter !== 'all' ? 'No Matching Requests Found' : 'No Help Requests Found'}
            </h3>
            <p className="text-muted">
              {searchQuery || statusFilter !== 'all' 
                ? 'Try adjusting your search or filter criteria.' 
                : 'There are currently no help requests to display.'}
            </p>
            {(searchQuery || statusFilter !== 'all') && (
              <button 
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                }}
                className="btn btn-outline-warning mt-3"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="row">
            {filteredRequests.map((request) => (
              <div key={request.id} className="col-12 mb-4">
                <div className={`card shadow-sm border-0 ${request.status !== 'pending' ? 'opacity-75' : ''}`}>
                  {/* Card Header */}
                  <div style={cardHeaderStyle}>
                    <div className="d-flex justify-content-between align-items-center">
                      <div className="d-flex align-items-center">
                        <User size={24} className="me-3" />
                        <div>
                          <h5 className="mb-1">{request.name}</h5>
                          <small style={{ color: '#FFE4B5' }}>Request ID: {request.id}</small>
                        </div>
                      </div>
                      <div className={`${getStatusBadgeClass(request.status)} d-flex align-items-center gap-2`}>
                        {getStatusIcon(request.status)}
                        <span className="text-capitalize">{request.status}</span>
                      </div>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="card-body">
                    <div className="row">
                      {/* Left Column - Contact & Order Info */}
                      <div className="col-md-6 mb-3">
                        <div className="d-flex align-items-center mb-3">
                          <Phone size={20} className="text-warning me-3" />
                          <span>{request.phone}</span>
                        </div>
                        
                        {request.email && (
                          <div className="d-flex align-items-center mb-3">
                            <Mail size={20} className="text-warning me-3" />
                            <span>{request.email}</span>
                          </div>
                        )}
                        
                        {request.orderId && (
                          <div className="d-flex align-items-center mb-3">
                            <Package size={20} className="text-warning me-3" />
                            <span>Order: {request.orderId}</span>
                          </div>
                        )}
                        
                        <div className="d-flex align-items-center mb-3">
                          <Calendar size={20} className="text-warning me-3" />
                          <span>{formatDate(request.createdAt)}</span>
                        </div>
                        
                        {request.updatedAt && request.status !== 'pending' && (
                          <div className="d-flex align-items-center mb-3">
                            <Clock size={20} className="text-muted me-3" />
                            <small className="text-muted">Updated: {formatDate(request.updatedAt)}</small>
                          </div>
                        )}
                      </div>

                      {/* Right Column - Screenshot */}
                      {request.screenshotUrl && (
                        <div className="col-md-6 mb-3">
                          <div className="d-flex align-items-center mb-2">
                            <Image size={20} className="text-warning me-2" />
                            <small className="fw-medium">Screenshot</small>
                          </div>
                          <img
                            src={request.screenshotUrl}
                            alt="Help request screenshot"
                            className="img-fluid rounded border"
                            style={{ 
                              height: '150px', 
                              objectFit: 'cover', 
                              cursor: 'pointer',
                              transition: 'opacity 0.3s'
                            }}
                            onClick={() => setFullscreenImage(request.screenshotUrl)}
                            onMouseEnter={(e) => e.target.style.opacity = '0.9'}
                            onMouseLeave={(e) => e.target.style.opacity = '1'}
                          />
                        </div>
                      )}
                    </div>

                    {/* Problem Description */}
                    <div className="mt-4">
                      <h6 className="fw-bold mb-3">Problem Description</h6>
                      <div className="p-3 bg-light rounded border">
                        <p className="mb-0">{request.problem}</p>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    {request.status === 'pending' && (
                      <div className="mt-4 d-flex gap-2">
                        <button
                          onClick={() => handleStatusUpdate(request.id, 'resolved')}
                          className="btn btn-success d-flex align-items-center gap-2"
                          disabled={updatingStatus === request.id}
                        >
                          {updatingStatus === request.id ? (
                            <>
                              <div className="spinner-border spinner-border-sm" role="status">
                                <span className="visually-hidden">Loading...</span>
                              </div>
                              Updating...
                            </>
                          ) : (
                            <>
                              <CheckCircle size={16} />
                              Resolve
                            </>
                          )}
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(request.id, 'rejected')}
                          className="btn btn-danger d-flex align-items-center gap-2"
                          disabled={updatingStatus === request.id}
                        >
                          {updatingStatus === request.id ? (
                            <>
                              <div className="spinner-border spinner-border-sm" role="status">
                                <span className="visually-hidden">Loading...</span>
                              </div>
                              Updating...
                            </>
                          ) : (
                            <>
                              <XCircle size={16} />
                              Reject
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen Image Modal */}
      {fullscreenImage && (
        <div 
          className="modal fade show d-block" 
          tabIndex={-1}
          style={{ backgroundColor: 'rgba(0,0,0,0.9)' }}
          onClick={() => setFullscreenImage(null)}
        >
          <div className="modal-dialog modal-xl modal-dialog-centered">
            <div className="modal-content bg-transparent border-0">
              <div className="modal-body p-0 text-center">
                <img
                  src={fullscreenImage}
                  alt="Fullscreen screenshot"
                  className="img-fluid"
                  style={{ maxHeight: '90vh' }}
                />
                <button
                  onClick={() => setFullscreenImage(null)}
                  className="btn-close btn-close-white position-absolute top-0 end-0 m-3"
                  style={{ fontSize: '1.5rem' }}
                ></button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HelpRequestsComponent;