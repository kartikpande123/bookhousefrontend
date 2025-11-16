import React, { useState } from 'react';
import { Eye, EyeOff, Phone, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import logo from "../images/logo-1.png";
import API_BASE_URL from './ApiConfig';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const Login = () => {
  const [formData, setFormData] = useState({
    phone: '',
    password: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear errors when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^\d{10}$/.test(formData.phone.replace(/\D/g, ''))) {
      newErrors.phone = 'Please enter a valid 10-digit phone number';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (validateForm()) {
      setIsLoading(true);

      try {
        const response = await fetch(`${API_BASE_URL}/api/users/login`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            phone: formData.phone.trim(),
            password: formData.password
          })
        });

        const result = await response.json();

        if (response.ok && result.success) {
          console.log('User logged in:', result.data);

          toast.success('Login successful! Welcome back!', {
            position: 'top-right',
            autoClose: 3000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
          });

          // Store user phone number in localStorage
          localStorage.setItem('userPhone', formData.phone.trim());
          
          // Store the complete user data if needed
          localStorage.setItem('user', JSON.stringify(result.data));

          // Small delay to show the success message before redirect
          setTimeout(() => {
            navigate(-1);
          }, 1000);

        } else {
          // Handle different error scenarios
          if (response.status === 404) {
            toast.error('User not found. Please check your phone number or sign up first.', {
              position: 'top-right',
              autoClose: 4000,
              hideProgressBar: false,
              closeOnClick: true,
              pauseOnHover: true,
              draggable: true,
            });
          } else if (response.status === 401) {
            toast.error('Wrong password. Please try again.', {
              position: 'top-right',
              autoClose: 4000,
              hideProgressBar: false,
              closeOnClick: true,
              pauseOnHover: true,
              draggable: true,
            });
          } else if (response.status === 400) {
            // Handle validation errors
            if (result.errors && Array.isArray(result.errors)) {
              const serverErrors = {};
              result.errors.forEach(error => {
                if (error.includes('phone') || error.includes('Phone')) {
                  serverErrors.phone = error;
                  toast.error(`Phone: ${error}`, {
                    position: 'top-right',
                    autoClose: 4000,
                  });
                }
                if (error.includes('password') || error.includes('Password')) {
                  serverErrors.password = error;
                  toast.error(`Password: ${error}`, {
                    position: 'top-right',
                    autoClose: 4000,
                  });
                }
              });
              setErrors(serverErrors);
            } else {
              toast.error(result.message || 'Invalid input. Please check your details.', {
                position: 'top-right',
                autoClose: 4000,
              });
            }
          } else {
            // Generic error message
            toast.error(result.message || 'Login failed. Please try again.', {
              position: 'top-right',
              autoClose: 4000,
              hideProgressBar: false,
              closeOnClick: true,
              pauseOnHover: true,
              draggable: true,
            });
          }
        }
      } catch (error) {
        console.error('Login error:', error);
        toast.error('Network error. Please check your connection and try again.', {
          position: 'top-right',
          autoClose: 5000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
        });
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Toast Container */}
      <ToastContainer />
      
      <div className="container-fluid vh-100">
        <div className="row h-100">
          {/* Left Side - Book Theme */}
          <div className="col-lg-6 d-none d-lg-flex align-items-center justify-content-center" style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            position: 'relative',
            overflow: 'hidden'
          }}>
            {/* Floating Elements */}
            <div style={{
              position: 'absolute',
              top: '15%',
              left: '10%',
              width: '80px',
              height: '80px',
              background: 'rgba(255,255,255,0.1)',
              borderRadius: '50%',
              animation: 'float 6s ease-in-out infinite'
            }}></div>
            <div style={{
              position: 'absolute',
              top: '70%',
              right: '15%',
              width: '120px',
              height: '120px',
              background: 'rgba(255,255,255,0.08)',
              borderRadius: '50%',
              animation: 'float 8s ease-in-out infinite reverse'
            }}></div>

            <div className="text-center text-white px-5" style={{
              position: 'relative',
              zIndex: 1,
              maxWidth: '450px'
            }}>
              {/* Logo Section */}
              <div className="mb-4">
                <div style={{
                  width: '120px',
                  height: '120px',
                  background: 'rgba(255,255,255,0.2)',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto',
                  backdropFilter: 'blur(10px)',
                  border: '2px solid rgba(255,255,255,0.3)'
                }}>
                  <img src={logo} alt='logo' style={{
                    height: "100px",
                    width: "100px",
                    borderRadius: "50%"
                  }} />
                </div>

                <h1 className="h2 mt-4 mb-0 font-weight-bold">Venkateshwara</h1>
                <p className="text-white-50 mb-0">Online Book House</p>
              </div>

              {/* Content Section */}
              <div>
                <h2 className="h3 mb-3 font-weight-bold">Welcome Back!</h2>
                <p className="lead mb-4 text-white-75">
                  Continue your literary journey with us. Access your account to explore our vast collection of books and discover new stories.
                </p>
                <div className="mt-4">
                  <p className="text-white-75 mb-0" style={{ fontSize: '0.9rem' }}>
                    "A reader lives a thousand lives before he dies. The man who never reads lives only one."
                  </p>
                  <small className="text-white-50">- George R.R. Martin</small>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - Login Form */}
          <div className="col-lg-6 col-12 d-flex align-items-center justify-content-center p-4" style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            minHeight: '100vh',
            fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif'
          }}>
            <div className="w-100" style={{ maxWidth: '400px' }}>
              {/* Mobile Logo */}
              <div className="d-lg-none text-center mb-4">
                <div style={{
                  width: '90px',
                  height: '90px',
                  background: 'rgba(255, 255, 255, 0.15)',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto',
                  boxShadow: '0 15px 35px rgba(0, 0, 0, 0.2)',
                  backdropFilter: 'blur(10px)',
                  border: '2px solid rgba(255, 255, 255, 0.3)'
                }}>
                  <img src={logo} alt='logo' style={{
                    height: "85px",
                    width: "85px",
                    borderRadius: "50%",
                    objectFit: 'cover'
                  }} />
                </div>
                <h2 className="h4 mt-3 mb-0" style={{
                  color: 'white',
                  fontWeight: '700',
                  textShadow: '0 2px 10px rgba(0, 0, 0, 0.3)',
                  letterSpacing: '0.5px'
                }}>Venkateshwara Online Book House</h2>
              </div>

              <div style={{
                background: 'rgba(255, 255, 255, 0.95)',
                borderRadius: '25px',
                padding: '40px 30px',
                boxShadow: '0 25px 50px rgba(0, 0, 0, 0.2)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                backdropFilter: 'blur(15px)',
                position: 'relative'
              }}>
                {/* Header */}
                <div className="text-center mb-4">
                  <h3 className="h4 font-weight-bold text-dark mb-2" style={{
                    color: '#2c3e50',
                    fontWeight: '800',
                    fontSize: '1.5rem'
                  }}>Welcome Back</h3>
                  <p style={{
                    color: '#6c757d',
                    fontSize: '0.95rem',
                    marginBottom: '0',
                    fontWeight: '500'
                  }}>Sign in to your account</p>
                </div>

                <form onSubmit={handleSubmit}>
                  {/* Phone Field */}
                  <div className="mb-3">
                    <label className="form-label" style={{
                      color: '#2c3e50',
                      fontWeight: '600',
                      fontSize: '0.9rem',
                      marginBottom: '8px',
                      display: 'flex',
                      alignItems: 'center'
                    }}>
                      <Phone size={16} className="me-2" />
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                      style={{
                        padding: '15px 18px',
                        border: '2px solid #e8ecf0',
                        borderRadius: '15px',
                        fontSize: '16px',
                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                        backgroundColor: '#fafbfc',
                        fontWeight: '500',
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)'
                      }}
                      placeholder="Enter your phone number"
                      disabled={isLoading}
                    />
                    {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
                  </div>

                  {/* Password Field */}
                  <div className="mb-4">
                    <label className="form-label" style={{
                      color: '#2c3e50',
                      fontWeight: '600',
                      fontSize: '0.9rem',
                      marginBottom: '8px',
                      display: 'flex',
                      alignItems: 'center'
                    }}>
                      <Lock size={16} className="me-2" />
                      Password
                    </label>
                    <div className="position-relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        value={formData.password}
                        onChange={handleInputChange}
                        className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                        style={{
                          padding: '15px 55px 15px 18px',
                          border: '2px solid #e8ecf0',
                          borderRadius: '15px',
                          fontSize: '16px',
                          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                          backgroundColor: '#fafbfc',
                          fontWeight: '500',
                          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)'
                        }}
                        placeholder="Enter your password"
                        disabled={isLoading}
                      />
                      <button
                        type="button"
                        className="btn position-absolute"
                        style={{
                          right: '15px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          border: 'none',
                          background: 'none',
                          color: '#6c757d',
                          padding: '8px',
                          borderRadius: '8px',
                          transition: 'all 0.2s ease'
                        }}
                        onClick={() => setShowPassword(!showPassword)}
                        disabled={isLoading}
                      >
                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                      </button>
                    </div>
                    {errors.password && <div className="invalid-feedback">{errors.password}</div>}
                  </div>

                  {/* Forgot Password Link */}
                  <div className="text-end mb-4">
                    <a href="#" style={{
                      color: '#667eea',
                      textDecoration: 'none',
                      fontSize: '0.9rem',
                      fontWeight: '500',
                      transition: 'all 0.2s ease'
                    }}>
                      Forgot Password?
                    </a>
                  </div>

                  {/* Login Button */}
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="btn w-100 text-white font-weight-bold mb-4"
                    style={{
                      background: isLoading
                        ? 'linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)'
                        : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      border: 'none',
                      borderRadius: '15px',
                      padding: '16px',
                      fontSize: '16px',
                      fontWeight: '700',
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      boxShadow: '0 8px 25px rgba(102, 126, 234, 0.4)',
                      letterSpacing: '0.5px',
                      textTransform: 'uppercase',
                      cursor: isLoading ? 'not-allowed' : 'pointer'
                    }}
                  >
                    {isLoading ? 'Signing In...' : 'Login'}
                  </button>

                  {/* Sign Up Link */}
                  <div className="text-center">
                    <p style={{
                      color: '#6c757d',
                      marginBottom: '0',
                      fontSize: '0.9rem',
                      fontWeight: '500'
                    }}>
                      Don't have an account?
                      <a href="/signup" style={{
                        color: '#667eea',
                        textDecoration: 'none',
                        fontWeight: '600',
                        marginLeft: '5px',
                        transition: 'all 0.2s ease'
                      }}>
                        Sign Up
                      </a>
                    </p>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bootstrap CSS */}
      <link
        href="https://cdnjs.cloudflare.com/ajax/libs/bootstrap/5.3.0/css/bootstrap.min.css"
        rel="stylesheet"
      />

      {/* Custom Styles */}
      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        
        .form-control:focus {
          border-color: #667eea !important;
          background-color: #fff !important;
          box-shadow: 0 4px 15px rgba(102, 126, 234, 0.15) !important;
        }
        
        .form-control:not(:focus) {
          border-color: #e8ecf0 !important;
          background-color: #fafbfc !important;
        }
        
        .btn:hover:not(:disabled) {
          transform: translateY(-3px);
          box-shadow: 0 12px 35px rgba(102, 126, 234, 0.5) !important;
        }
        
        .text-white-75 {
          color: rgba(255, 255, 255, 0.75) !important;
        }
        
        .text-white-50 {
          color: rgba(255, 255, 255, 0.5) !important;
        }
        
        .font-weight-bold {
          font-weight: 700 !important;
        }
        
        .vh-100 {
          height: 100vh !important;
        }
        
        .h-100 {
          height: 100% !important;
        }
        
        a:hover {
          text-decoration: underline !important;
        }
        
        .position-absolute button:hover:not(:disabled) {
          background-color: #f8f9fa !important;
        }
        
        @media (max-width: 991.98px) {
          .container-fluid {
            padding: 0;
          }
          
          .col-12 {
            min-height: 100vh;
            padding: 20px;
          }
        }
      `}</style>
    </div>
  );
};

export default Login;