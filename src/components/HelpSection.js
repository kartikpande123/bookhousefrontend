import React, { useState, useRef } from 'react';
import { MessageCircle, Upload, User, Mail, Phone, Package, FileText, Send, Check } from 'lucide-react';
import axios from 'axios';
import API_BASE_URL from './ApiConfig';

const HelpSection = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    orderId: '',
    problem: '',
    screenshot: null
  });
  
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  
  const pulseRingRef = useRef(null);
  const liveChatTextRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        setError('File size too large. Maximum allowed size is 10MB');
        return;
      }
      if (!file.type.startsWith('image/')) {
        setError('Only image files are allowed for screenshots');
        return;
      }
      setError(null);
      setFormData(prev => ({
        ...prev,
        screenshot: file
      }));
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        setError('File size too large. Maximum allowed size is 10MB');
        return;
      }
      if (!file.type.startsWith('image/')) {
        setError('Only image files are allowed for screenshots');
        return;
      }
      setError(null);
      setFormData(prev => ({
        ...prev,
        screenshot: file
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name);
      formDataToSend.append('email', formData.email);
      formDataToSend.append('phone', formData.phone);
      formDataToSend.append('orderId', formData.orderId);
      formDataToSend.append('problem', formData.problem);
      if (formData.screenshot) {
        formDataToSend.append('screenshot', formData.screenshot);
      }

      const response = await axios.post(`${API_BASE_URL}/api/help-request`, formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data.success) {
        setIsSubmitted(true);
        
        // Reset form after 3 seconds
        setTimeout(() => {
          setIsSubmitted(false);
          setFormData({
            name: '',
            email: '',
            phone: '',
            orderId: '',
            problem: '',
            screenshot: null
          });
          if (fileInputRef.current) {
            fileInputRef.current.value = '';
          }
        }, 3000);
      } else {
        setError(response.data.message || 'Failed to submit help request');
      }
    } catch (err) {
      console.error('Error submitting help request:', err);
      if (err.response) {
        setError(err.response.data.message || 'Failed to submit help request');
      } else if (err.request) {
        setError('Network error. Please check your connection and try again.');
      } else {
        setError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const whatsappContainerStyle = {
    position: 'fixed',
    bottom: '20px',
    right: '20px',
    zIndex: 1000,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '8px',
    animation: 'slideInUp 0.5s ease-out'
  };

  const whatsappButtonStyle = {
    backgroundColor: isHovered ? '#128C7E' : '#25D366',
    color: 'white',
    borderRadius: '50%',
    width: '60px',
    height: '60px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    textDecoration: 'none',
    boxShadow: isHovered ? '0 8px 25px rgba(37, 211, 102, 0.5)' : '0 4px 12px rgba(37, 211, 102, 0.3)',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    border: 'none',
    position: 'relative',
    overflow: 'hidden',
    transform: isHovered ? 'scale(1.1) rotate(5deg)' : 'scale(1) rotate(0deg)'
  };

  const whatsappTextStyle = {
    backgroundColor: isHovered ? '#128C7E' : '#25D366',
    color: 'white',
    padding: '8px 16px',
    borderRadius: '20px',
    fontSize: '14px',
    fontWeight: '600',
    textDecoration: 'none',
    boxShadow: '0 2px 8px rgba(37, 211, 102, 0.2)',
    whiteSpace: 'nowrap',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    opacity: 0,
    transform: isHovered ? 'translateY(-5px)' : 'translateY(0)',
    animation: 'fadeInUp 0.5s ease-out 0.2s forwards'
  };

  const pulseRingStyle = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: '60px',
    height: '60px',
    borderRadius: '50%',
    backgroundColor: 'rgba(37, 211, 102, 0.3)',
    animation: isHovered ? 'pulse 0.8s infinite' : 'pulse 2s infinite'
  };

  const fileUploadStyle = {
    border: `2px dashed ${isDragging ? '#007bff' : '#dee2e6'}`,
    borderRadius: '8px',
    padding: '40px 20px',
    textAlign: 'center',
    backgroundColor: isDragging ? '#f8f9fa' : 'white',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  };

  const headerStyle = {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    padding: '40px 0',
    marginBottom: '50px'
  };

  return (
    <>
      {/* Bootstrap CSS */}
      <link 
        href="https://cdnjs.cloudflare.com/ajax/libs/bootstrap/5.3.0/css/bootstrap.min.css" 
        rel="stylesheet" 
      />
      
      <div style={{ fontFamily: 'Arial, sans-serif', minHeight: '100vh' }}>
        {/* Header Section */}
        <div style={headerStyle}>
          <div className="container">
            <div className="row justify-content-center text-center">
              <div className="col-lg-8">
                <h1 className="display-5 fw-bold mb-3">
                  <FileText size={40} className="me-3" />
                  Help & Support
                </h1>
                <p className="lead mb-0">
                  We're here to help! Submit your query and get quick assistance.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-8">
              <div className="card shadow-lg border-0" style={{ borderRadius: '15px' }}>
                <div className="card-body p-5">
                  {isSubmitted ? (
                    <div className="text-center py-5">
                      <div 
                        className="d-inline-flex align-items-center justify-content-center mb-4"
                        style={{
                          width: '80px',
                          height: '80px',
                          backgroundColor: '#28a745',
                          borderRadius: '50%',
                          color: 'white'
                        }}
                      >
                        <Check size={40} />
                      </div>
                      <h3 className="text-success mb-3">Thank You!</h3>
                      <p className="text-muted">
                        Your support request has been submitted successfully. 
                        Our team will contact you within 24 hours.
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit}>
                      {error && (
                        <div className="alert alert-danger mb-4">
                          {error}
                        </div>
                      )}
                      <div className="row">
                        {/* Name Field */}
                        <div className="col-md-6 mb-4">
                          <label className="form-label fw-semibold">
                            <User size={18} className="me-2" />
                            Full Name *
                          </label>
                          <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleInputChange}
                            className="form-control form-control-lg"
                            placeholder="Enter your full name"
                            required
                            style={{ borderRadius: '8px', border: '2px solid #e9ecef' }}
                          />
                        </div>

                        {/* Email Field */}
                        <div className="col-md-6 mb-4">
                          <label className="form-label fw-semibold">
                            <Mail size={18} className="me-2" />
                            Email Address
                          </label>
                          <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            className="form-control form-control-lg"
                            placeholder="Enter your email"
                            style={{ borderRadius: '8px', border: '2px solid #e9ecef' }}
                          />
                        </div>

                        {/* Phone Field */}
                        <div className="col-md-6 mb-4">
                          <label className="form-label fw-semibold">
                            <Phone size={18} className="me-2" />
                            Phone Number *
                          </label>
                          <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleInputChange}
                            className="form-control form-control-lg"
                            placeholder="Enter your phone number"
                            required
                            style={{ borderRadius: '8px', border: '2px solid #e9ecef' }}
                          />
                        </div>

                        {/* Order ID Field */}
                        <div className="col-md-6 mb-4">
                          <label className="form-label fw-semibold">
                            <Package size={18} className="me-2" />
                            Order ID
                          </label>
                          <input
                            type="text"
                            name="orderId"
                            value={formData.orderId}
                            onChange={handleInputChange}
                            className="form-control form-control-lg"
                            placeholder="Enter your order ID"
                            style={{ borderRadius: '8px', border: '2px solid #e9ecef' }}
                          />
                        </div>

                        {/* Problem Statement */}
                        <div className="col-12 mb-4">
                          <label className="form-label fw-semibold">
                            <FileText size={18} className="me-2" />
                            Problem Statement *
                          </label>
                          <textarea
                            name="problem"
                            value={formData.problem}
                            onChange={handleInputChange}
                            className="form-control"
                            rows="5"
                            placeholder="Please describe your issue in detail..."
                            required
                            style={{ borderRadius: '8px', border: '2px solid #e9ecef', resize: 'vertical' }}
                          />
                        </div>

                        {/* Screenshot Upload */}
                        <div className="col-12 mb-4">
                          <label className="form-label fw-semibold">
                            <Upload size={18} className="me-2" />
                            Screenshot (Optional)
                          </label>
                          <div
                            style={fileUploadStyle}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                            onClick={() => fileInputRef.current.click()}
                          >
                            <Upload size={48} className="text-muted mb-3" />
                            <p className="mb-2">
                              {formData.screenshot ? (
                                <span className="text-success">
                                  <Check size={16} className="me-2" />
                                  {formData.screenshot.name}
                                </span>
                              ) : (
                                <span>
                                  <strong>Click to upload</strong> or drag and drop
                                </span>
                              )}
                            </p>
                            <small className="text-muted">PNG, JPG, JPEG up to 10MB</small>
                            <input
                              type="file"
                              id="screenshot"
                              ref={fileInputRef}
                              accept="image/*"
                              onChange={handleFileChange}
                              style={{ display: 'none' }}
                            />
                          </div>
                        </div>

                        {/* Submit Button */}
                        <div className="col-12 text-center">
                          <button
                            type="submit"
                            className="btn btn-lg px-5 py-3"
                            style={{
                              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                              border: 'none',
                              borderRadius: '25px',
                              color: 'white',
                              fontWeight: '600',
                              fontSize: '16px',
                              transition: 'all 0.3s ease',
                              minWidth: '200px'
                            }}
                            onMouseOver={(e) => {
                              e.target.style.transform = 'translateY(-2px)';
                              e.target.style.boxShadow = '0 8px 25px rgba(102, 126, 234, 0.3)';
                            }}
                            onMouseOut={(e) => {
                              e.target.style.transform = 'translateY(0)';
                              e.target.style.boxShadow = 'none';
                            }}
                            disabled={isSubmitting}
                          >
                            {isSubmitting ? (
                              <>
                                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                Submitting...
                              </>
                            ) : (
                              <>
                                <Send size={20} className="me-2" />
                                Submit Request
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </form>
                  )}
                </div>
              </div>

              {/* Additional Help Text */}
              <div className="text-center mt-5 mb-5">
                <p className="text-muted">
                  Need immediate assistance? Contact us via WhatsApp for instant support!
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* WhatsApp Float Button */}
        <div style={whatsappContainerStyle}>
          <span ref={liveChatTextRef} style={whatsappTextStyle}>Live Chat</span>
          <div style={{ position: 'relative' }}>
            <div ref={pulseRingRef} style={pulseRingStyle}></div>
            <a
              href="https://wa.me/917022852377"
              target="_blank"
              rel="noopener noreferrer"
              style={whatsappButtonStyle}
              className="whatsapp-button"
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
            >
              <MessageCircle size={28} />
            </a>
          </div>
        </div>

        {/* CSS Animations */}
        <style>{`
          @keyframes pulse {
            0% {
              transform: translate(-50%, -50%) scale(1);
              opacity: 1;
            }
            70% {
              transform: translate(-50%, -50%) scale(1.4);
              opacity: 0;
            }
            100% {
              transform: translate(-50%, -50%) scale(1.4);
              opacity: 0;
            }
          }

          @keyframes slideInUp {
            from {
              transform: translateY(100px);
              opacity: 0;
            }
            to {
              transform: translateY(0);
              opacity: 1;
            }
          }

          @keyframes fadeInUp {
            from {
              opacity: 0;
              transform: translateY(10px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @keyframes bounce {
            0%, 20%, 50%, 80%, 100% {
              transform: translateY(0);
            }
            40% {
              transform: translateY(-5px);
            }
            60% {
              transform: translateY(-3px);
            }
          }

          /* Ripple effect on click */
          .whatsapp-button:active::after {
            content: '';
            position: absolute;
            top: 50%;
            left: 50%;
            width: 0;
            height: 0;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.3);
            transform: translate(-50%, -50%);
            animation: ripple 0.6s ease-out;
          }

          @keyframes ripple {
            to {
              width: 100px;
              height: 100px;
              opacity: 0;
            }
          }
        `}</style>
      </div>
    </>
  );
};

export default HelpSection;