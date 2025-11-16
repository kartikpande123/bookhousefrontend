import React, { useState } from 'react';
import { ShoppingCart, User, Phone, Mail, MapPin, FileText, Send } from 'lucide-react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import API_BASE_URL from './ApiConfig';

export default function BulkOrderPage() {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    pincode: '',
    requirements: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/bulkorder`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        console.log('Form submitted:', formData);
        toast.success('Bulk order request submitted successfully!', {
          position: "top-right",
          autoClose: 5000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
        });
        
        // Reset form
        setFormData({
          name: '',
          phone: '',
          email: '',
          address: '',
          pincode: '',
          requirements: ''
        });
      } else {
        const error = await response.json();
        toast.error(`Submission failed: ${error.message}`, {
          position: "top-right",
          autoClose: 5000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
        });
      }
    } catch (err) {
      console.error('Error submitting form:', err);
      toast.error('Error submitting form. Please try again.', {
        position: "top-right",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const headerStyle = {
    background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
    minHeight: '300px',
    position: 'relative',
    overflow: 'hidden'
  };

  const submitButtonStyle = {
    background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
    border: 'none',
    transition: 'all 0.3s ease',
    height: '60px',
    fontSize: '18px'
  };

  const inputStyle = {
    height: '50px',
    fontSize: '16px',
    borderColor: '#e9ecef',
    transition: 'all 0.3s ease'
  };

  const textareaStyle = {
    fontSize: '16px',
    borderColor: '#e9ecef',
    transition: 'all 0.3s ease',
    resize: 'none'
  };

  return (
    <div className="min-vh-100" style={{backgroundColor: '#f8f9fa'}}>
      {/* External Bootstrap CSS CDN */}
      <link 
        href="https://cdnjs.cloudflare.com/ajax/libs/bootstrap/5.3.0/css/bootstrap.min.css" 
        rel="stylesheet" 
      />
      
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-lg-10 col-xl-8">
            <div className="card shadow-lg border-0" style={{borderRadius: '20px', overflow: 'hidden'}}>
              
              {/* Header Section */}
              <div className="text-center text-white d-flex align-items-center justify-content-center" style={headerStyle}>
                <div className="text-center" style={{zIndex: 2}}>
                  <div 
                    className="d-inline-flex align-items-center justify-content-center rounded-circle mb-4 shadow-lg"
                    style={{
                      width: '100px',
                      height: '100px',
                      backgroundColor: 'rgba(255, 255, 255, 0.2)',
                      backdropFilter: 'blur(10px)'
                    }}
                  >
                    <ShoppingCart size={50} />
                  </div>
                  <h1 className="display-3 fw-bold mb-4" style={{fontSize: '3.5rem'}}>Bulk Order</h1>
                  <p className="fs-5 mb-0 px-3" style={{opacity: 0.95, maxWidth: '600px'}}>
                    Get the best prices for large quantities. Fill out the form below and we'll prepare a custom quote for you.
                  </p>
                </div>
                
                {/* Background decorations */}
                <div style={{
                  position: 'absolute',
                  top: '-50px',
                  right: '-50px',
                  width: '200px',
                  height: '200px',
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  borderRadius: '50%'
                }}></div>
                <div style={{
                  position: 'absolute',
                  bottom: '-80px',
                  left: '-80px',
                  width: '250px',
                  height: '250px',
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                  borderRadius: '50%'
                }}></div>
              </div>

              {/* Form Section */}
              <div className="p-5" style={{backgroundColor: '#ffffff'}}>
                <div className="mb-5">
                  <h3 className="text-center mb-4 fw-bold text-dark">Request Your Custom Quote</h3>
                  <hr className="mx-auto" style={{width: '100px', height: '3px', backgroundColor: '#764ba2', border: 'none'}} />
                </div>

                <form onSubmit={handleSubmit}>
                  <div className="row g-4">
                    
                    {/* Name Field */}
                    <div className="col-12">
                      <label className="form-label fw-bold text-dark mb-3" style={{fontSize: '16px'}}>
                        <User className="me-2" size={20} style={{color: '#764ba2'}} />
                        Full Name *
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        placeholder="Enter your full name"
                        className="form-control shadow-sm"
                        style={{...inputStyle, borderRadius: '10px'}}
                        onFocus={(e) => {
                          e.target.style.borderColor = '#764ba2';
                          e.target.style.boxShadow = '0 0 0 0.2rem rgba(118, 75, 162, 0.25)';
                        }}
                        onBlur={(e) => {
                          e.target.style.borderColor = '#e9ecef';
                          e.target.style.boxShadow = 'none';
                        }}
                      />
                    </div>

                    {/* Phone and Email Row */}
                    <div className="col-lg-6">
                      <label className="form-label fw-bold text-dark mb-3" style={{fontSize: '16px'}}>
                        <Phone className="me-2" size={20} style={{color: '#764ba2'}} />
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        required
                        placeholder="Enter your phone number"
                        className="form-control shadow-sm"
                        style={{...inputStyle, borderRadius: '10px'}}
                        onFocus={(e) => {
                          e.target.style.borderColor = '#764ba2';
                          e.target.style.boxShadow = '0 0 0 0.2rem rgba(118, 75, 162, 0.25)';
                        }}
                        onBlur={(e) => {
                          e.target.style.borderColor = '#e9ecef';
                          e.target.style.boxShadow = 'none';
                        }}
                      />
                    </div>

                    <div className="col-lg-6">
                      <label className="form-label fw-bold text-dark mb-3" style={{fontSize: '16px'}}>
                        <Mail className="me-2" size={20} style={{color: '#764ba2'}} />
                        Email Address <span className="text-muted fw-normal">(Optional)</span>
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Enter your email address"
                        className="form-control shadow-sm"
                        style={{...inputStyle, borderRadius: '10px'}}
                        onFocus={(e) => {
                          e.target.style.borderColor = '#764ba2';
                          e.target.style.boxShadow = '0 0 0 0.2rem rgba(118, 75, 162, 0.25)';
                        }}
                        onBlur={(e) => {
                          e.target.style.borderColor = '#e9ecef';
                          e.target.style.boxShadow = 'none';
                        }}
                      />
                    </div>

                    {/* Address and Pincode Row */}
                    <div className="col-lg-8">
                      <label className="form-label fw-bold text-dark mb-3" style={{fontSize: '16px'}}>
                        <MapPin className="me-2" size={20} style={{color: '#764ba2'}} />
                        Complete Address *
                      </label>
                      <textarea
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        required
                        rows="4"
                        placeholder="Enter your complete address including city and state"
                        className="form-control shadow-sm"
                        style={{...textareaStyle, borderRadius: '10px'}}
                        onFocus={(e) => {
                          e.target.style.borderColor = '#764ba2';
                          e.target.style.boxShadow = '0 0 0 0.2rem rgba(118, 75, 162, 0.25)';
                        }}
                        onBlur={(e) => {
                          e.target.style.borderColor = '#e9ecef';
                          e.target.style.boxShadow = 'none';
                        }}
                      />
                    </div>

                    <div className="col-lg-4">
                      <label className="form-label fw-bold text-dark mb-3" style={{fontSize: '16px'}}>
                        <MapPin className="me-2" size={20} style={{color: '#764ba2'}} />
                        Pincode *
                      </label>
                      <input
                        type="text"
                        name="pincode"
                        value={formData.pincode}
                        onChange={handleChange}
                        required
                        placeholder="Enter pincode"
                        className="form-control shadow-sm"
                        style={{...inputStyle, borderRadius: '10px'}}
                        onFocus={(e) => {
                          e.target.style.borderColor = '#764ba2';
                          e.target.style.boxShadow = '0 0 0 0.2rem rgba(118, 75, 162, 0.25)';
                        }}
                        onBlur={(e) => {
                          e.target.style.borderColor = '#e9ecef';
                          e.target.style.boxShadow = 'none';
                        }}
                      />
                    </div>

                    {/* Requirements Field */}
                    <div className="col-12">
                      <label className="form-label fw-bold text-dark mb-3" style={{fontSize: '16px'}}>
                        <FileText className="me-2" size={20} style={{color: '#764ba2'}} />
                        Bulk Order Requirements *
                      </label>
                      <textarea
                        name="requirements"
                        value={formData.requirements}
                        onChange={handleChange}
                        required
                        rows="8"
                        placeholder="Please provide detailed information about your bulk order requirements:

• Product names and quantities needed
• Preferred delivery timeline
• Any special packaging requirements
• Budget range or target price per unit
• Any other specific needs or questions

The more details you provide, the better we can serve you."
                        className="form-control shadow-sm"
                        style={{...textareaStyle, borderRadius: '10px'}}
                        onFocus={(e) => {
                          e.target.style.borderColor = '#764ba2';
                          e.target.style.boxShadow = '0 0 0 0.2rem rgba(118, 75, 162, 0.25)';
                        }}
                        onBlur={(e) => {
                          e.target.style.borderColor = '#e9ecef';
                          e.target.style.boxShadow = 'none';
                        }}
                      />
                    </div>

                    {/* Submit Button */}
                    <div className="col-12 pt-4">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="btn w-100 text-white fw-bold shadow-lg"
                        style={{
                          ...submitButtonStyle, 
                          borderRadius: '15px',
                          opacity: isSubmitting ? 0.7 : 1
                        }}
                        onMouseEnter={(e) => {
                          if (!isSubmitting) {
                            e.target.style.transform = 'translateY(-3px)';
                            e.target.style.boxShadow = '0 15px 35px rgba(118, 75, 162, 0.4)';
                          }
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.transform = 'translateY(0)';
                          e.target.style.boxShadow = '0 8px 25px rgba(0,0,0,0.15)';
                        }}
                      >
                        <span className="d-flex align-items-center justify-content-center">
                          <Send className="me-3" size={24} />
                          {isSubmitting ? 'Submitting...' : 'Submit Bulk Order Request'}
                        </span>
                      </button>
                    </div>
                  </div>
                </form>
              </div>

              {/* Contact Note Section */}
              <div className="p-4" style={{backgroundColor: '#f8f9ff'}}>
                <div className="d-flex align-items-center p-4 rounded-3" style={{backgroundColor: '#ffffff', border: '1px solid #e9ecef'}}>
                  <div 
                    className="flex-shrink-0 rounded-circle d-flex align-items-center justify-content-center me-4"
                    style={{
                      width: '60px',
                      height: '60px',
                      background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                      color: 'white'
                    }}
                  >
                    <Phone size={24} />
                  </div>
                  <div>
                    <h4 className="mb-2 fw-bold text-dark">We'll Contact You Shortly</h4>
                    <p className="mb-0 text-muted" style={{fontSize: '16px'}}>
                      Our team will review your bulk order request and get back to you within 24 hours with a customized quote and timeline.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Toast Container */}
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
        style={{
          zIndex: 9999
        }}
      />
    </div>
  );
}