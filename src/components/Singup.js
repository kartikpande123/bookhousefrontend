import React, { useState } from 'react';
import { Eye, EyeOff, Book, Users, Award, Sparkles, Mail, Phone, User, Lock, CheckCircle, XCircle } from 'lucide-react';
import logo from "../images/logo-1.png"
import { toast, ToastContainer } from 'react-toastify';
import API_BASE_URL from './ApiConfig';
import 'react-toastify/dist/ReactToastify.css';
import { useNavigate } from 'react-router-dom';

const Signup = () => {
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        email: '',
        password: '',
        confirmPassword: ''
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [errors, setErrors] = useState({});
    const [passwordValidation, setPasswordValidation] = useState({
        length: false,
        number: false,
        letter: false,
        special: false
    });
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const validatePassword = (password) => {
        const validation = {
            length: password.length >= 6,
            number: /\d/.test(password),
            letter: /[a-zA-Z]/.test(password),
            special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
        };
        setPasswordValidation(validation);
        return Object.values(validation).every(v => v);
    };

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

        // Validate password in real-time
        if (name === 'password') {
            validatePassword(value);
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.name.trim()) {
            newErrors.name = 'Name is required';
        }

        if (!formData.phone.trim()) {
            newErrors.phone = 'Phone number is required';
        } else if (!/^\d{10}$/.test(formData.phone.replace(/\D/g, ''))) {
            newErrors.phone = 'Please enter a valid 10-digit phone number';
        }

        if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = 'Please enter a valid email address';
        }

        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (!validatePassword(formData.password)) {
            newErrors.password = 'Password must meet all requirements';
        }

        if (!formData.confirmPassword) {
            newErrors.confirmPassword = 'Please confirm your password';
        } else if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (validateForm()) {
            setIsLoading(true);

            try {
                const trimmedPhone = formData.phone.trim();
                const trimmedEmail = formData.email?.trim(); // email is optional

                let isDuplicate = false;
                let duplicateMessage = "";

                // SSE-based phone check
                const phoneCheck = () =>
                    new Promise((resolve) => {
                        const source = new EventSource(`${API_BASE_URL}/api/users?phone=${trimmedPhone}`);

                        source.addEventListener('user-found', (e) => {
                            isDuplicate = true;
                            duplicateMessage = "Phone number is already in use";
                            source.close();
                            resolve(true);
                        });

                        source.addEventListener('not-found', () => {
                            source.close();
                            resolve(false);
                        });

                        source.addEventListener('error', () => {
                            console.error('Phone check SSE error');
                            source.close();
                            resolve(false); // fallback to allow register
                        });
                    });

                // SSE-based email check
                const emailCheck = () =>
                    new Promise((resolve) => {
                        if (!trimmedEmail) return resolve(false);

                        const source = new EventSource(`${API_BASE_URL}/api/users?email=${trimmedEmail}`);

                        source.addEventListener('user-found', (e) => {
                            isDuplicate = true;
                            duplicateMessage = "Email is already in use";
                            source.close();
                            resolve(true);
                        });

                        source.addEventListener('not-found', () => {
                            source.close();
                            resolve(false);
                        });

                        source.addEventListener('error', () => {
                            console.error('Email check SSE error');
                            source.close();
                            resolve(false); // fallback to allow register
                        });
                    });

                const phoneExists = await phoneCheck();
                if (!phoneExists) {
                    const emailExists = await emailCheck();
                }

                // ❌ If duplicate found, show error and stop
                if (isDuplicate) {
                    toast.error(duplicateMessage, {
                        position: "top-right",
                        autoClose: 3000,
                    });
                    setIsLoading(false);
                    return;
                }

                // ✅ Register user
                const response = await fetch(`${API_BASE_URL}/api/users/register`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        name: formData.name.trim(),
                        phone: trimmedPhone,
                        email: trimmedEmail || undefined,
                        password: formData.password
                    })
                });

                const result = await response.json();

                if (response.ok && result.success) {
                    toast.success('Account created successfully! Redirecting to login...', {
                        position: "top-right",
                        autoClose: 3000,
                        onClose: () => {
                            navigate('/login');
                        }
                    });
                    console.log('User registered successfully:', result.data);
                } else {
                    if (result.errors && Array.isArray(result.errors)) {
                        const serverErrors = {};
                        result.errors.forEach(error => {
                            if (error.includes('Name')) serverErrors.name = error;
                            if (error.includes('Phone')) serverErrors.phone = error;
                            if (error.includes('email')) serverErrors.email = error;
                            if (error.includes('Password')) serverErrors.password = error;
                        });
                        setErrors(serverErrors);

                        toast.error('Please fix the form errors and try again', {
                            position: "top-right",
                            autoClose: 3000,
                        });
                    } else {
                        toast.error(result.message || 'Registration failed. Please try again.', {
                            position: "top-right",
                            autoClose: 3000,
                        });
                    }
                }

            } catch (error) {
                console.error('Error registering user:', error);
                toast.error('Network error. Please check your connection and try again.', {
                    position: "top-right",
                    autoClose: 3000,
                });
            } finally {
                setIsLoading(false);
            }
        }
    };





    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
            {/* Bootstrap CSS */}
            <link
                href="https://cdnjs.cloudflare.com/ajax/libs/bootstrap/5.3.0/css/bootstrap.min.css"
                rel="stylesheet"
            />

            {/* Toast Container */}
            <ToastContainer />

            <div className="container-fluid h-100">
                <div className="row min-vh-100">
                    {/* Left Side - Book Theme */}
                    <div className="col-lg-6 d-none d-lg-flex" style={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        position: 'relative',
                        overflow: 'hidden'
                    }}>
                        {/* Floating Elements */}
                        <div style={{
                            position: 'absolute',
                            top: '10%',
                            left: '10%',
                            width: '80px',
                            height: '80px',
                            background: 'rgba(255,255,255,0.1)',
                            borderRadius: '50%',
                            animation: 'float 6s ease-in-out infinite'
                        }}></div>
                        <div style={{
                            position: 'absolute',
                            top: '60%',
                            right: '15%',
                            width: '120px',
                            height: '120px',
                            background: 'rgba(255,255,255,0.08)',
                            borderRadius: '50%',
                            animation: 'float 8s ease-in-out infinite reverse'
                        }}></div>

                        <div className="d-flex flex-column justify-content-center align-items-center text-white p-5 position-relative z-index-1">
                            {/* Logo Section */}
                            <div className="text-center mb-5">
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
                                    <img src={logo} alt='logo' id='logo' style={{
                                        height: "100px",
                                        width: "100px",
                                        borderRadius: "50%"
                                    }} />
                                </div>
                                <h1 className="h2 mt-4 mb-0 font-weight-bold">Venkateshwara</h1>
                                <p className="text-white-50 mb-0">Online Book House</p>
                            </div>

                            {/* Content Section */}
                            <div className="text-center max-w-md">
                                <h2 className="h3 mb-4 font-weight-bold">Discover Your Next Great Read</h2>
                                <p className="lead mb-4 text-white-75">
                                    Join thousands of book lovers who trust BookHaven for their literary adventures.
                                    From bestsellers to hidden gems, we have something for every reader.
                                </p>

                                {/* Features */}
                                <div className="row text-center mt-5">
                                    <div className="col-4">
                                        <div className="mb-3">
                                            <Users size={32} className="text-white mb-2" />
                                            <h6 className="font-weight-bold">50K+ Readers</h6>
                                            <small className="text-white-75">Happy customers</small>
                                        </div>
                                    </div>
                                    <div className="col-4">
                                        <div className="mb-3">
                                            <Award size={32} className="text-white mb-2" />
                                            <h6 className="font-weight-bold">Premium Quality</h6>
                                            <small className="text-white-75">Curated collection</small>
                                        </div>
                                    </div>
                                    <div className="col-4">
                                        <div className="mb-3">
                                            <Sparkles size={32} className="text-white mb-2" />
                                            <h6 className="font-weight-bold">Best Prices</h6>
                                            <small className="text-white-75">Unbeatable deals</small>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Side - Signup Form */}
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
                                    <img src={logo} alt='logo' id='logo' style={{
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
                                padding: '35px 30px',
                                boxShadow: '0 25px 50px rgba(0, 0, 0, 0.2)',
                                border: '1px solid rgba(255, 255, 255, 0.3)',
                                backdropFilter: 'blur(15px)',
                                position: 'relative'
                            }}>
                                {/* Header with floating effect */}
                                <div className="text-center mb-4" style={{
                                    position: 'relative',
                                    zIndex: 1
                                }}>
                                    <h3 className="h4 font-weight-bold text-dark mb-2" style={{
                                        color: '#2c3e50',
                                        fontWeight: '800',
                                        fontSize: '1.5rem',
                                        marginBottom: '8px'
                                    }}>Create Your Account</h3>
                                    <p style={{
                                        color: '#6c757d',
                                        fontSize: '0.95rem',
                                        marginBottom: '0',
                                        fontWeight: '500'
                                    }}>Join our community of book lovers today</p>
                                </div>

                                <div>
                                    {/* Name Field */}
                                    <div className="mb-3">
                                        <label className="form-label" style={{
                                            color: '#2c3e50',
                                            fontWeight: '600',
                                            fontSize: '0.9rem',
                                            marginBottom: '8px',
                                            display: 'flex',
                                            alignItems: 'center'
                                        }}>
                                            <User size={16} className="me-2" />
                                            Full Name *
                                        </label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleInputChange}
                                            className={`form-control ${errors.name ? 'is-invalid' : ''}`}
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
                                            placeholder="Enter your full name"
                                            onFocus={(e) => {
                                                e.target.style.borderColor = '#667eea';
                                                e.target.style.backgroundColor = '#fff';
                                                e.target.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.15)';
                                            }}
                                            onBlur={(e) => {
                                                e.target.style.borderColor = '#e8ecf0';
                                                e.target.style.backgroundColor = '#fafbfc';
                                                e.target.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.04)';
                                            }}
                                        />
                                        {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                                    </div>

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
                                            Phone Number *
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
                                            onFocus={(e) => {
                                                e.target.style.borderColor = '#667eea';
                                                e.target.style.backgroundColor = '#fff';
                                                e.target.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.15)';
                                            }}
                                            onBlur={(e) => {
                                                e.target.style.borderColor = '#e8ecf0';
                                                e.target.style.backgroundColor = '#fafbfc';
                                                e.target.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.04)';
                                            }}
                                        />
                                        {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
                                    </div>

                                    {/* Email Field */}
                                    <div className="mb-3">
                                        <label className="form-label" style={{
                                            color: '#2c3e50',
                                            fontWeight: '600',
                                            fontSize: '0.9rem',
                                            marginBottom: '8px',
                                            display: 'flex',
                                            alignItems: 'center'
                                        }}>
                                            <Mail size={16} className="me-2" />
                                            Email Address (Optional)
                                        </label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleInputChange}
                                            className={`form-control ${errors.email ? 'is-invalid' : ''}`}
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
                                            placeholder="Enter your email address"
                                            onFocus={(e) => {
                                                e.target.style.borderColor = '#667eea';
                                                e.target.style.backgroundColor = '#fff';
                                                e.target.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.15)';
                                            }}
                                            onBlur={(e) => {
                                                e.target.style.borderColor = '#e8ecf0';
                                                e.target.style.backgroundColor = '#fafbfc';
                                                e.target.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.04)';
                                            }}
                                        />
                                        {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                                    </div>

                                    {/* Password Field */}
                                    <div className="mb-3">
                                        <label className="form-label" style={{
                                            color: '#2c3e50',
                                            fontWeight: '600',
                                            fontSize: '0.9rem',
                                            marginBottom: '8px',
                                            display: 'flex',
                                            alignItems: 'center'
                                        }}>
                                            <Lock size={16} className="me-2" />
                                            Password *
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
                                                placeholder="Create a strong password"
                                                onFocus={(e) => {
                                                    e.target.style.borderColor = '#667eea';
                                                    e.target.style.backgroundColor = '#fff';
                                                    e.target.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.15)';
                                                }}
                                                onBlur={(e) => {
                                                    e.target.style.borderColor = '#e8ecf0';
                                                    e.target.style.backgroundColor = '#fafbfc';
                                                    e.target.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.04)';
                                                }}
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
                                                onMouseOver={(e) => e.target.style.backgroundColor = '#f8f9fa'}
                                                onMouseOut={(e) => e.target.style.backgroundColor = 'transparent'}
                                            >
                                                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                            </button>
                                        </div>

                                        {/* Password Requirements */}
                                        <div className="mt-3" style={{
                                            backgroundColor: '#f8f9fa',
                                            borderRadius: '12px',
                                            padding: '15px',
                                            border: '1px solid #e9ecef'
                                        }}>
                                            <div className="row">
                                                <div className="col-6">
                                                    <small className={`d-flex align-items-center ${passwordValidation.length ? 'text-success' : 'text-muted'}`} style={{
                                                        fontSize: '0.8rem',
                                                        fontWeight: '500',
                                                        marginBottom: '6px'
                                                    }}>
                                                        {passwordValidation.length ? <CheckCircle size={14} className="me-1" /> : <XCircle size={14} className="me-1" />}
                                                        6+ characters
                                                    </small>
                                                    <small className={`d-flex align-items-center ${passwordValidation.number ? 'text-success' : 'text-muted'}`} style={{
                                                        fontSize: '0.8rem',
                                                        fontWeight: '500'
                                                    }}>
                                                        {passwordValidation.number ? <CheckCircle size={14} className="me-1" /> : <XCircle size={14} className="me-1" />}
                                                        One number
                                                    </small>
                                                </div>
                                                <div className="col-6">
                                                    <small className={`d-flex align-items-center ${passwordValidation.letter ? 'text-success' : 'text-muted'}`} style={{
                                                        fontSize: '0.8rem',
                                                        fontWeight: '500',
                                                        marginBottom: '6px'
                                                    }}>
                                                        {passwordValidation.letter ? <CheckCircle size={14} className="me-1" /> : <XCircle size={14} className="me-1" />}
                                                        One letter
                                                    </small>
                                                    <small className={`d-flex align-items-center ${passwordValidation.special ? 'text-success' : 'text-muted'}`} style={{
                                                        fontSize: '0.8rem',
                                                        fontWeight: '500'
                                                    }}>
                                                        {passwordValidation.special ? <CheckCircle size={14} className="me-1" /> : <XCircle size={14} className="me-1" />}
                                                        One special char
                                                    </small>
                                                </div>
                                            </div>
                                        </div>

                                        {errors.password && <div className="invalid-feedback">{errors.password}</div>}
                                    </div>

                                    {/* Confirm Password Field */}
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
                                            Confirm Password *
                                        </label>
                                        <div className="position-relative">
                                            <input
                                                type={showConfirmPassword ? 'text' : 'password'}
                                                name="confirmPassword"
                                                value={formData.confirmPassword}
                                                onChange={handleInputChange}
                                                className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`}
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
                                                placeholder="Confirm your password"
                                                onFocus={(e) => {
                                                    e.target.style.borderColor = '#667eea';
                                                    e.target.style.backgroundColor = '#fff';
                                                    e.target.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.15)';
                                                }}
                                                onBlur={(e) => {
                                                    e.target.style.borderColor = '#e8ecf0';
                                                    e.target.style.backgroundColor = '#fafbfc';
                                                    e.target.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.04)';
                                                }}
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
                                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                onMouseOver={(e) => e.target.style.backgroundColor = '#f8f9fa'}
                                                onMouseOut={(e) => e.target.style.backgroundColor = 'transparent'}
                                            >
                                                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                            </button>
                                        </div>
                                        {errors.confirmPassword && <div className="invalid-feedback">{errors.confirmPassword}</div>}
                                    </div>

                                    {/* Submit Button */}
                                    <button
                                        onClick={handleSubmit}
                                        disabled={isLoading}
                                        className="btn w-100 text-white font-weight-bold"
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
                                        onMouseOver={(e) => {
                                            if (!isLoading) {
                                                e.target.style.transform = 'translateY(-3px)';
                                                e.target.style.boxShadow = '0 12px 35px rgba(102, 126, 234, 0.5)';
                                            }
                                        }}
                                        onMouseOut={(e) => {
                                            if (!isLoading) {
                                                e.target.style.transform = 'translateY(0)';
                                                e.target.style.boxShadow = '0 8px 25px rgba(102, 126, 234, 0.4)';
                                            }
                                        }}
                                    >
                                        {isLoading ? 'Creating Account...' : 'Create Account'}
                                    </button>

                                    <div className="text-center mt-4">
                                        <p style={{
                                            color: '#6c757d',
                                            marginBottom: '0',
                                            fontSize: '0.9rem',
                                            fontWeight: '500'
                                        }}>
                                            Already have an account?
                                            <a href="/login" style={{
                                                color: '#667eea',
                                                textDecoration: 'none',
                                                fontWeight: '600',
                                                marginLeft: '5px',
                                                transition: 'all 0.2s ease'
                                            }}
                                                onMouseOver={(e) => e.target.style.textDecoration = 'underline'}
                                                onMouseOut={(e) => e.target.style.textDecoration = 'none'}
                                            >
                                                Login
                                            </a>
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Custom Animations */}
            <style jsx>{`
                @keyframes float {
                    0%, 100% { transform: translateY(0px); }
                    50% { transform: translateY(-20px); }
                }
                
                .form-control:focus {
                    box-shadow: 0 0 0 0.2rem rgba(102, 126, 234, 0.25) !important;
                }
                
                .text-white-75 {
                    color: rgba(255, 255, 255, 0.75) !important;
                }
                
                .text-white-50 {
                    color: rgba(255, 255, 255, 0.5) !important;
                }
                
                .font-weight-medium {
                    font-weight: 500 !important;
                }
            `}</style>
        </div>
    );
};

export default Signup;