import React, { useState, useEffect, useRef } from 'react';
import { Upload, Book, Calendar, Hash, DollarSign, FileText, Globe, Package, Users, Percent, X, ArrowLeft, Check } from 'lucide-react';
import API_BASE_URL from './ApiConfig';
import "./AdminAddBook.css"

const AddBookForm = () => {
  const [categories, setCategories] = useState([]);
  const [filteredCategories, setFilteredCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [alphabetFilter, setAlphabetFilter] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [bookImages, setBookImages] = useState([null, null]);
  const [bookImageFiles, setBookImageFiles] = useState([null, null]); // Store actual file objects
  const [showPopup, setShowPopup] = useState(false);
  
  // Reference for the category dropdown to auto-open
  const categorySelectRef = useRef(null);
  
  const [formData, setFormData] = useState({
    bookName: '',
    author: '',
    publisher: '',
    isbn: '',
    mrp: '',
    discountPrice: '',
    description: '',
    language: '',
    binding: '',
    publishingDate: '',
    totalPages: '',
    quantity: ''
  });

  // Calculate discount percentage
  const calculateDiscountPercentage = () => {
    const mrp = parseFloat(formData.mrp) || 0;
    const discountPrice = parseFloat(formData.discountPrice) || 0;
    
    if (mrp > 0 && discountPrice > 0 && discountPrice < mrp) {
      const discount = ((mrp - discountPrice) / mrp) * 100;
      return discount.toFixed(1);
    }
    return '0.0';
  };

  // Get category display name
  const getCategoryDisplayName = () => {
    const category = categories.find(cat => cat.id === selectedCategory);
    if (!category) return 'Not selected';
    
    if (category.subCategory2) {
      return `${category.category} > ${category.subCategory} > ${category.subCategory2}`;
    }
    return `${category.category} > ${category.subCategory}`;
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return 'Not specified';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  // Fetch categories on component mount
  useEffect(() => {
    fetchCategories();
  }, []);

  // Filter categories based on alphabet input and auto-open dropdown
  useEffect(() => {
    if (alphabetFilter === '') {
      setFilteredCategories(categories);
    } else {
      const filtered = categories.filter(category => 
        category.category.toLowerCase().startsWith(alphabetFilter.toLowerCase()) ||
        category.subCategory.toLowerCase().startsWith(alphabetFilter.toLowerCase()) ||
        (category.subCategory2 && category.subCategory2.toLowerCase().startsWith(alphabetFilter.toLowerCase()))
      );
      setFilteredCategories(filtered);
      
      // Auto-open dropdown if there are matches
      if (filtered.length > 0 && categorySelectRef.current) {
        categorySelectRef.current.focus();
        // Small delay to ensure the dropdown opens
        setTimeout(() => {
          if (categorySelectRef.current) {
            categorySelectRef.current.click();
          }
        }, 100);
      }
    }
  }, [alphabetFilter, categories]);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/categories`);
      const result = await response.json();
      
      if (result.success) {
        setCategories(result.data);
        setFilteredCategories(result.data);
      } else {
        console.error('Error fetching categories:', result.message);
        alert('Failed to load categories: ' + result.message);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
      alert('Failed to load categories. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle ISBN input - only numbers and max 13 digits
  const handleIsbnChange = (e) => {
    const value = e.target.value.replace(/[^0-9]/g, ''); // Remove non-numeric characters
    if (value.length <= 13) {
      setFormData(prev => ({
        ...prev,
        isbn: value
      }));
    }
  };

  const handleAlphabetFilter = (e) => {
    const value = e.target.value.replace(/[^a-zA-Z]/g, '').toLowerCase();
    setAlphabetFilter(value);
  };

  const handleImageUpload = (index, e) => {
    const file = e.target.files[0];
    if (file) {
      // Store the actual file object
      const newImageFiles = [...bookImageFiles];
      newImageFiles[index] = file;
      setBookImageFiles(newImageFiles);

      // Create preview URL
      const reader = new FileReader();
      reader.onload = (e) => {
        const newImages = [...bookImages];
        newImages[index] = e.target.result;
        setBookImages(newImages);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = () => {
    // Validate required fields
    if (!bookImages[0]) {
      alert('Please upload at least one book image (Image 1 is required)');
      return;
    }
    if (!formData.bookName.trim()) {
      alert('Please enter book name');
      return;
    }
    if (!formData.author.trim()) {
      alert('Please enter author name');
      return;
    }
    if (!formData.mrp) {
      alert('Please enter MRP');
      return;
    }
    if (!formData.quantity) {
      alert('Please enter quantity');
      return;
    }
    if (!selectedCategory) {
      alert('Please select a category');
      return;
    }
    
    // Validate ISBN if provided - must be exactly 13 digits
    if (formData.isbn && formData.isbn.length !== 13) {
      alert('ISBN must be exactly 13 digits');
      return;
    }

    // Show confirmation popup
    setShowPopup(true);
  };

  const handleFinalSubmit = async () => {
    setSubmitting(true);
    
    try {
      // Create FormData object for multipart/form-data
      const formDataToSend = new FormData();
      
      // Add form fields
      formDataToSend.append('bookName', formData.bookName.trim());
      formDataToSend.append('author', formData.author.trim());
      formDataToSend.append('publisher', formData.publisher.trim());
      formDataToSend.append('isbn', formData.isbn.trim());
      formDataToSend.append('mrp', formData.mrp);
      formDataToSend.append('discountPrice', formData.discountPrice || '');
      formDataToSend.append('description', formData.description.trim());
      formDataToSend.append('language', formData.language.trim());
      formDataToSend.append('binding', formData.binding);
      formDataToSend.append('publishingDate', formData.publishingDate);
      formDataToSend.append('totalPages', formData.totalPages || '');
      formDataToSend.append('quantity', formData.quantity);
      formDataToSend.append('category', selectedCategory);
      
      // Add image files
      bookImageFiles.forEach((file, index) => {
        if (file) {
          formDataToSend.append('images', file);
        }
      });

      // Make API call
      const response = await fetch(`${API_BASE_URL}/api/books`, {
        method: 'POST',
        body: formDataToSend
      });

      const result = await response.json();

      if (result.success) {
        alert('Book added successfully!');
        setShowPopup(false);
        
        // Reset form
        resetForm();
      } else {
        alert('Error adding book: ' + result.message);
      }
    } catch (error) {
      console.error('Error submitting book:', error);
      alert('Failed to add book. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      bookName: '',
      author: '',
      publisher: '',
      isbn: '',
      mrp: '',
      discountPrice: '',
      description: '',
      language: '',
      binding: '',
      publishingDate: '',
      totalPages: '',
      quantity: ''
    });
    setSelectedCategory('');
    setBookImages([null, null]);
    setBookImageFiles([null, null]);
    setAlphabetFilter('');
  };

  const formatCategoryDisplay = (category) => {
    if (category.subCategory2) {
      return `${category.category} > ${category.subCategory} > ${category.subCategory2}`;
    }
    return `${category.category} > ${category.subCategory}`;
  };

  return (
    <div className="page-container">
      <div className="main-wrapper">
        {/* Header */}
        <div className="header-section">
          <h1 className="header-title">
            <Book size={40} />
            Add Book
          </h1>
          <p className="header-subtitle">Add a new book to your collection</p>
        </div>

        {/* Main Form Container */}
        <div className="form-container">
          
          {/* Category Selection Section */}
          <div className="category-section">
            <h2 className="section-title">
              <Package size={20} color="#ea580c" />
              Category Selection
            </h2>
            
            <div className="category-grid">
              {/* Alphabet Filter */}
              <div>
                <div className="form-control">
                  <label className="label">
                    Filter by Alphabet (A-Z only)
                  </label>
                  <input
                    type="text"
                    className="input"
                    value={alphabetFilter}
                    onChange={handleAlphabetFilter}
                    placeholder="Type a, b, c..."
                    maxLength="1"
                  />
                </div>
              </div>

              {/* Category Dropdown */}
              <div>
                <div className="form-control">
                  <label className="label">
                    Select Category
                  </label>
                  <select
                    ref={categorySelectRef}
                    className="select"
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    disabled={loading}
                  >
                    <option value="">Select a category...</option>
                    {filteredCategories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {formatCategoryDisplay(category)}
                      </option>
                    ))}
                  </select>
                  {loading && (
                    <small className="loading-text">Loading categories...</small>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Book Information Section */}
          <div className="book-info-grid">
            
            {/* Left Column */}
            <div>
              
              {/* Book Name */}
              <div className="form-control">
                <label className="label">
                  <Book size={16} className="label-icon" />
                  Book Name *
                </label>
                <input
                  type="text"
                  name="bookName"
                  className="input"
                  value={formData.bookName}
                  onChange={handleInputChange}
                  placeholder="Enter book name"
                  required
                />
              </div>

              {/* Author */}
              <div className="form-control">
                <label className="label">
                  <Users size={16} className="label-icon" />
                  Author *
                </label>
                <input
                  type="text"
                  name="author"
                  className="input"
                  value={formData.author}
                  onChange={handleInputChange}
                  placeholder="Enter author name"
                  required
                />
              </div>

              {/* Publisher */}
              <div className="form-control">
                <label className="label">
                  Publisher
                </label>
                <input
                  type="text"
                  name="publisher"
                  className="input"
                  value={formData.publisher}
                  onChange={handleInputChange}
                  placeholder="Enter publisher name"
                />
              </div>

              {/* ISBN - Numbers only, exactly 13 digits */}
              <div className="form-control">
                <label className="label">
                  <Hash size={16} className="label-icon" />
                  ISBN Number (13 digits only)
                </label>
                <input
                  type="text"
                  name="isbn"
                  className="input"
                  value={formData.isbn}
                  onChange={handleIsbnChange}
                  placeholder="Enter 13-digit ISBN number"
                  maxLength="13"
                />
                <small className="isbn-counter">
                  {formData.isbn.length}/13 digits
                  {formData.isbn && formData.isbn.length !== 13 && formData.isbn.length > 0 && (
                    <span className="isbn-error"> - Must be exactly 13 digits</span>
                  )}
                </small>
              </div>

              {/* Pricing Section */}
              <div className="pricing-grid">
                <div className="form-control">
                  <label className="label">
                    <DollarSign size={16} className="label-icon" />
                    MRP *
                  </label>
                  <input
                    type="number"
                    name="mrp"
                    className="input"
                    value={formData.mrp}
                    onChange={handleInputChange}
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
                <div className="form-control">
                  <label className="label">
                    Discount Price
                  </label>
                  <input
                    type="number"
                    name="discountPrice"
                    className="input"
                    value={formData.discountPrice}
                    onChange={handleInputChange}
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                  />
                </div>
                <div className="form-control">
                  <label className="label">
                    <Percent size={16} className="label-icon" />
                    Discount %
                  </label>
                  <div className="discount-display">
                    {calculateDiscountPercentage()}%
                  </div>
                </div>
              </div>

              {/* Language & Binding */}
              <div className="language-binding-grid">
                <div className="form-control">
                  <label className="label">
                    <Globe size={16} className="label-icon" />
                    Language
                  </label>
                  <input
                    type="text"
                    name="language"
                    className="input"
                    value={formData.language}
                    onChange={handleInputChange}
                    placeholder="e.g., English"
                  />
                </div>
                <div className="form-control">
                  <label className="label">
                    Binding
                  </label>
                  <select
                    name="binding"
                    className="select"
                    value={formData.binding}
                    onChange={handleInputChange}
                  >
                    <option value="">Select binding</option>
                    <option value="Hardcover">Hardcover</option>
                    <option value="Paperback">Paperback</option>
                    <option value="Spiral">Spiral</option>
                    <option value="Board Book">Board Book</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div>
              
              {/* Book Images */}
              <div className="form-control">
                <label className="label">
                  <Upload size={16} className="label-icon" />
                  Book Images (Image 1 Required*, Image 2 Optional)
                </label>
                <div className="image-upload-grid">
                  {[0, 1].map((index) => (
                    <div key={index}>
                      <div className="image-upload-container">
                        {bookImages[index] ? (
                          <div className="uploaded-image-wrapper">
                            <img
                              src={bookImages[index]}
                              alt={`Book ${index + 1}`}
                              className="uploaded-image"
                            />
                            <button
                              type="button"
                              className="remove-image-btn"
                              onClick={() => {
                                const newImages = [...bookImages];
                                const newImageFiles = [...bookImageFiles];
                                newImages[index] = null;
                                newImageFiles[index] = null;
                                setBookImages(newImages);
                                setBookImageFiles(newImageFiles);
                              }}
                            >
                              ×
                            </button>
                          </div>
                        ) : (
                          <div className="upload-placeholder">
                            <Upload size={32} color="#9ca3af" />
                            <p className="upload-text">
                              {index === 0 ? 'Image 1 (Required)' : 'Image 2 (Optional)'}
                            </p>
                          </div>
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden-input"
                          onChange={(e) => handleImageUpload(index, e)}
                          required={index === 0}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Publishing Date & Pages */}
              <div className="date-pages-grid">
                <div className="form-control">
                  <label className="label">
                    <Calendar size={16} className="label-icon" />
                    Publishing Date
                  </label>
                  <input
                    type="date"
                    name="publishingDate"
                    className="input"
                    value={formData.publishingDate}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="form-control">
                  <label className="label">
                    Total Pages
                  </label>
                  <input
                    type="number"
                    name="totalPages"
                    className="input"
                    value={formData.totalPages}
                    onChange={handleInputChange}
                    placeholder="0"
                    min="1"
                  />
                </div>
              </div>

              {/* Quantity */}
              <div className="form-control">
                <label className="label">
                  Quantity *
                </label>
                <input
                  type="number"
                  name="quantity"
                  className="input"
                  value={formData.quantity}
                  onChange={handleInputChange}
                  placeholder="0"
                  min="1"
                  required
                />
              </div>

              {/* Description */}
              <div className="form-control">
                <label className="label">
                  <FileText size={16} className="label-icon" />
                  Book Description
                </label>
                <textarea
                  name="description"
                  className="textarea"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Enter book description..."
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="submit-section">
            <button className="submit-btn" onClick={handleSubmit} disabled={submitting}>
              <Book size={20} />
              Add Book to Collection
            </button>
          </div>
        </div>
      </div>

      {/* Confirmation Popup */}
      {showPopup && (
        <div className="popup-overlay" onClick={(e) => e.target === e.currentTarget && setShowPopup(false)}>
          <div className="popup-container">
            {/* Popup Header */}
            <div className="popup-header">
              <div className="popup-title">
                <Book size={24} />
                Confirm Book Details
              </div>
              <button className="close-btn" onClick={() => setShowPopup(false)} disabled={submitting}>
                <X size={20} />
              </button>
            </div>

            {/* Popup Content */}
            <div className="popup-content">
              <div className="details-grid">
                {/* Basic Information */}
                <div className="detail-section">
                  <div className="detail-section-title">
                    <Book size={20} color="#ea580c" />
                    Basic Information
                  </div>
                  <div className="detail-item">
                    <div className="detail-label">Book Name:</div>
                    <div className="detail-value">{formData.bookName || 'Not specified'}</div>
                  </div>
                  <div className="detail-item">
                    <div className="detail-label">Author:</div>
                    <div className="detail-value">{formData.author || 'Not specified'}</div>
                  </div>
                  <div className="detail-item">
                    <div className="detail-label">Publisher:</div>
                    <div className="detail-value">{formData.publisher || 'Not specified'}</div>
                  </div>
                  <div className="detail-item">
                    <div className="detail-label">Category:</div>
                    <div className="detail-value">{getCategoryDisplayName()}</div>
                  </div>
                  <div className="detail-item">
                    <div className="detail-label">ISBN:</div>
                    <div className="detail-value">{formData.isbn || 'Not specified'}</div>
                  </div>
                </div>

                {/* Pricing & Stock */}
                <div className="detail-section">
                  <div className="detail-section-title">
                    <DollarSign size={20} color="#ea580c" />
                    Pricing & Stock
                  </div>
                  <div className="detail-item">
                    <div className="detail-label">MRP:</div>
                    <div className="detail-value">₹{formData.mrp || '0.00'}</div>
                  </div>
                  <div className="detail-item">
                    <div className="detail-label">Discount Price:</div>
                    <div className="detail-value">₹{formData.discountPrice || 'Not specified'}</div>
                  </div>
                  <div className="detail-item">
                    <div className="detail-label">Discount:</div>
                    <div className="detail-value">{calculateDiscountPercentage()}%</div>
                  </div>
                  <div className="detail-item">
                    <div className="detail-label">Quantity:</div>
                    <div className="detail-value">{formData.quantity || '0'} units</div>
                  </div>
                </div>

                {/* Additional Details */}
                <div className="detail-section">
                  <div className="detail-section-title">
                    <FileText size={20} color="#ea580c" />
                    Additional Details
                  </div>
                  <div className="detail-item">
                    <div className="detail-label">Language:</div>
                    <div className="detail-value">{formData.language || 'Not specified'}</div>
                  </div>
                  <div className="detail-item">
                    <div className="detail-label">Binding:</div>
                    <div className="detail-value">{formData.binding || 'Not specified'}</div>
                  </div>
                  <div className="detail-item">
                    <div className="detail-label">Publishing Date:</div>
                    <div className="detail-value">{formatDate(formData.publishingDate)}</div>
                  </div>
                  <div className="detail-item">
                    <div className="detail-label">Total Pages:</div>
                    <div className="detail-value">{formData.totalPages || 'Not specified'}</div>
                  </div>
                </div>

                {/* Book Images */}
                <div className="detail-section">
                  <div className="detail-section-title">
                    <Upload size={20} color="#ea580c" />
                    Book Images
                  </div>
                  <div className="image-preview-container">
                    {bookImages.filter(img => img !== null).map((image, index) => (
                      <img
                        key={index}
                        src={image}
                        alt={`Book preview ${index + 1}`}
                        className="image-preview"
                      />
                    ))}
                    {bookImages.filter(img => img !== null).length === 0 && (
                      <div className="no-images-text">No images uploaded</div>
                    )}
                  </div>
                </div>
              </div>

              {/* Description */}
              {formData.description && (
                <div className="description-section">
                  <div className="detail-section-title">
                    <FileText size={20} color="#ea580c" />
                    Description
                  </div>
                  <div className="description-content">
                    {formData.description}
                  </div>
                </div>
              )}
            </div>

            {/* Popup Footer */}
            <div className="popup-footer">
              <button className="back-btn" onClick={() => setShowPopup(false)} disabled={submitting}>
                <ArrowLeft size={16} />
                Back to Edit
              </button>
              <button className="confirm-btn" onClick={handleFinalSubmit} disabled={submitting}>
                {submitting ? (
                  <>
                    <div className="spinner"></div>
                    Saving...
                  </>
                ) : (
                  <>
                    <Check size={16} />
                    Confirm & Submit
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddBookForm;