import React, { useState, useEffect } from 'react';
import API_BASE_URL from './ApiConfig';

export default function AdminCategory() {
  const [formData, setFormData] = useState({
    category: '',
    subCategory: '',
    subCategory2: ''
  });
  const [loading, setLoading] = useState(false);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [existingCategories, setExistingCategories] = useState([]);
  const [showCategorySelect, setShowCategorySelect] = useState(false);
  const [showSubCategorySelect, setShowSubCategorySelect] = useState(false);
  const [filteredSubCategories, setFilteredSubCategories] = useState([]);

  // Fetch existing categories on component mount
  useEffect(() => {
    fetchExistingCategories();
  }, []);

  const fetchExistingCategories = async () => {
    setCategoriesLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/categories`);
      const result = await response.json();
      
      if (response.ok && result.success) {
        setExistingCategories(result.data);
      } else {
        console.error('Failed to fetch categories:', result.message);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setCategoriesLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleCategorySelect = (selectedCategory) => {
    setFormData(prev => ({
      ...prev,
      category: selectedCategory.category,
      subCategory: '',
      subCategory2: ''
    }));
    
    // Filter subcategories for the selected category and remove duplicates
    const subCats = existingCategories
      .filter(cat => cat.category === selectedCategory.category)
      .map(cat => ({ subCategory: cat.subCategory, subCategory2: cat.subCategory2 }));
    
    // Remove duplicate subcategories based on subCategory name
    const uniqueSubCats = subCats.reduce((acc, current) => {
      const exists = acc.find(item => item.subCategory === current.subCategory);
      if (!exists) {
        acc.push(current);
      }
      return acc;
    }, []);
    
    setFilteredSubCategories(uniqueSubCats);
    setShowCategorySelect(false);
    setShowSubCategorySelect(false);
  };

  const handleSubCategorySelect = (selectedSubCategory) => {
    // Only fill category and subCategory, leave subCategory2 empty for editing
    setFormData(prev => ({
      ...prev,
      subCategory: selectedSubCategory.subCategory,
      subCategory2: '' // Always leave this empty when selecting existing subcategory
    }));
    setShowSubCategorySelect(false);
  };

  const handleSave = async () => {
    setLoading(true);
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/categories`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          category: formData.category,
          subCategory: formData.subCategory,
          subCategory2: formData.subCategory2 || null
        })
      });

      const result = await response.json();

      if (response.ok && result.success) {
        alert('Categories saved successfully!');
        console.log('Category saved with ID:', result.data.id);
        
        // Reset form and refresh categories
        setFormData({
          category: '',
          subCategory: '',
          subCategory2: ''
        });
        setFilteredSubCategories([]);
        fetchExistingCategories();
      } else {
        alert(result.message || 'Failed to save categories');
        console.error('Save failed:', result);
      }
    } catch (error) {
      console.error('Error saving categories:', error);
      alert('An error occurred while saving. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const clearForm = () => {
    setFormData({
      category: '',
      subCategory: '',
      subCategory2: ''
    });
    setFilteredSubCategories([]);
    setShowCategorySelect(false);
    setShowSubCategorySelect(false);
  };

  const isFormValid = formData.category.trim() && formData.subCategory.trim();

  // Get unique categories
  const uniqueCategories = existingCategories.reduce((acc, curr) => {
    if (!acc.find(cat => cat.category === curr.category)) {
      acc.push({ category: curr.category });
    }
    return acc;
  }, []);

  const gradientStyle = {
    background: 'linear-gradient(135deg, #8b4513 0%, #a0522d 50%, #d2691e 100%)'
  };

  const cardStyle = {
    borderRadius: '15px',
    boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
    overflow: 'hidden'
  };

  const inputStyle = {
    borderRadius: '10px',
    border: '2px solid #e9ecef',
    padding: '12px 16px',
    fontSize: '16px',
    transition: 'all 0.3s ease',
    position: 'relative'
  };

  const inputFocusStyle = {
    borderColor: '#a0522d',
    boxShadow: '0 0 0 0.2rem rgba(160, 82, 45, 0.25)'
  };

  const buttonStyle = {
    ...gradientStyle,
    border: 'none',
    borderRadius: '10px',
    padding: '15px 30px',
    fontSize: '18px',
    fontWeight: '600',
    color: 'white',
    transition: 'all 0.3s ease',
    transform: 'scale(1)',
    cursor: (isFormValid && !loading) ? 'pointer' : 'not-allowed'
  };

  const buttonHoverStyle = {
    transform: 'scale(1.02)',
    boxShadow: '0 8px 25px rgba(139, 69, 19, 0.3)'
  };

  const selectBoxStyle = {
    background: 'white',
    borderRadius: '12px',
    border: '1px solid #e0e6ed',
    boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
    maxHeight: '200px',
    overflowY: 'auto'
  };

  const dotStyle = (color) => ({
    width: '8px',
    height: '8px',
    backgroundColor: color,
    borderRadius: '50%',
    display: 'inline-block',
    marginRight: '10px'
  });

  // Professional button styles
  const professionalButtonStyles = {
    selectExisting: {
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      border: 'none',
      borderRadius: '8px',
      padding: '10px 20px',
      color: 'white',
      fontSize: '14px',
      fontWeight: '500',
      transition: 'all 0.3s ease',
      boxShadow: '0 4px 15px rgba(102, 126, 234, 0.25)',
      cursor: 'pointer'
    },
    selectSubCategory: {
      background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
      border: 'none',
      borderRadius: '8px',
      padding: '10px 20px',
      color: 'white',
      fontSize: '14px',
      fontWeight: '500',
      transition: 'all 0.3s ease',
      boxShadow: '0 4px 15px rgba(17, 153, 142, 0.25)',
      cursor: 'pointer'
    },
    clearForm: {
      background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%)',
      border: 'none',
      borderRadius: '8px',
      padding: '10px 20px',
      color: 'white',
      fontSize: '14px',
      fontWeight: '500',
      transition: 'all 0.3s ease',
      boxShadow: '0 4px 15px rgba(255, 107, 107, 0.25)',
      cursor: 'pointer'
    },
    disabled: {
      background: 'linear-gradient(135deg, #a8b8d8 0%, #c2c9d6 100%)',
      border: 'none',
      borderRadius: '8px',
      padding: '10px 20px',
      color: 'white',
      fontSize: '14px',
      fontWeight: '500',
      cursor: 'not-allowed',
      opacity: 0.7
    }
  };

  return (
    <div className="min-vh-100 bg-light py-5">
      {/* Bootstrap CSS CDN */}
      <link 
        href="https://cdnjs.cloudflare.com/ajax/libs/bootstrap/5.3.0/css/bootstrap.min.css"
        rel="stylesheet"
      />
      
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-8 col-md-10">
            
            {/* Main Card */}
            <div className="card border-0" style={cardStyle}>
              
              {/* Header */}
              <div className="card-header border-0 text-white p-5" style={gradientStyle}>
                <div className="text-center">
                  <h1 className="display-5 fw-bold mb-3">Add Categories</h1>
                  <p className="lead mb-0 opacity-75">
                    Organize your content with structured categories
                  </p>
                </div>
              </div>

              {/* Form Body */}
              <div className="card-body p-5">
                <div>
                  
                  {/* Quick Actions */}
                  <div className="mb-4">
                    <div className="d-flex flex-wrap gap-3">
                      <button
                        type="button"
                        style={categoriesLoading || existingCategories.length === 0 ? professionalButtonStyles.disabled : professionalButtonStyles.selectExisting}
                        onClick={() => setShowCategorySelect(!showCategorySelect)}
                        disabled={categoriesLoading || existingCategories.length === 0}
                        onMouseEnter={(e) => {
                          if (!categoriesLoading && existingCategories.length > 0) {
                            e.target.style.transform = 'translateY(-2px)';
                            e.target.style.boxShadow = '0 8px 25px rgba(102, 126, 234, 0.4)';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!categoriesLoading && existingCategories.length > 0) {
                            e.target.style.transform = 'translateY(0)';
                            e.target.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.25)';
                          }
                        }}
                      >
                        {categoriesLoading ? 'Loading...' : 'Select Existing Category'}
                      </button>
                      
                      {formData.category && filteredSubCategories.length > 0 && (
                        <button
                          type="button"
                          style={professionalButtonStyles.selectSubCategory}
                          onClick={() => setShowSubCategorySelect(!showSubCategorySelect)}
                          onMouseEnter={(e) => {
                            e.target.style.transform = 'translateY(-2px)';
                            e.target.style.boxShadow = '0 8px 25px rgba(17, 153, 142, 0.4)';
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.transform = 'translateY(0)';
                            e.target.style.boxShadow = '0 4px 15px rgba(17, 153, 142, 0.25)';
                          }}
                        >
                          Select Existing SubCategory to Edit
                        </button>
                      )}
                      
                      <button
                        type="button"
                        style={professionalButtonStyles.clearForm}
                        onClick={clearForm}
                        onMouseEnter={(e) => {
                          e.target.style.transform = 'translateY(-2px)';
                          e.target.style.boxShadow = '0 8px 25px rgba(255, 107, 107, 0.4)';
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.transform = 'translateY(0)';
                          e.target.style.boxShadow = '0 4px 15px rgba(255, 107, 107, 0.25)';
                        }}
                      >
                        Clear Form
                      </button>
                    </div>
                  </div>

                  {/* Category Selection Dropdown */}
                  {showCategorySelect && (
                    <div className="mb-4">
                      <div style={selectBoxStyle}>
                        <div className="p-4">
                          <h6 className="mb-3 fw-semibold text-dark">Select Category to Add SubCategory:</h6>
                          {uniqueCategories.length === 0 ? (
                            <p className="text-muted mb-0">No categories available</p>
                          ) : (
                            <div className="list-group list-group-flush">
                              {uniqueCategories.map((cat, index) => (
                                <button
                                  key={index}
                                  type="button"
                                  className="list-group-item list-group-item-action border-0 py-3"
                                  onClick={() => handleCategorySelect(cat)}
                                  style={{
                                    borderRadius: '8px',
                                    marginBottom: '8px',
                                    transition: 'all 0.2s ease',
                                    background: 'rgba(102, 126, 234, 0.05)',
                                    border: '1px solid rgba(102, 126, 234, 0.1)'
                                  }}
                                  onMouseEnter={(e) => {
                                    e.target.style.background = 'rgba(102, 126, 234, 0.1)';
                                    e.target.style.transform = 'translateX(5px)';
                                  }}
                                  onMouseLeave={(e) => {
                                    e.target.style.background = 'rgba(102, 126, 234, 0.05)';
                                    e.target.style.transform = 'translateX(0)';
                                  }}
                                >
                                  <span style={dotStyle('#667eea')}></span>
                                  <span style={{ fontWeight: '500', color: '#2d3748' }}>{cat.category}</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* SubCategory Selection Dropdown - Updated to not show subCategory2 */}
                  {showSubCategorySelect && filteredSubCategories.length > 0 && (
                    <div className="mb-4">
                      <div style={selectBoxStyle}>
                        <div className="p-4">
                          <h6 className="mb-3 fw-semibold text-dark">Select SubCategory to Edit or Add SubCategory2:</h6>
                          <div className="list-group list-group-flush">
                            {filteredSubCategories.map((subCat, index) => (
                              <button
                                key={index}
                                type="button"
                                className="list-group-item list-group-item-action border-0 py-3"
                                onClick={() => handleSubCategorySelect(subCat)}
                                style={{
                                  borderRadius: '8px',
                                  marginBottom: '8px',
                                  transition: 'all 0.2s ease',
                                  background: 'rgba(17, 153, 142, 0.05)',
                                  border: '1px solid rgba(17, 153, 142, 0.1)'
                                }}
                                onMouseEnter={(e) => {
                                  e.target.style.background = 'rgba(17, 153, 142, 0.1)';
                                  e.target.style.transform = 'translateX(5px)';
                                }}
                                onMouseLeave={(e) => {
                                  e.target.style.background = 'rgba(17, 153, 142, 0.05)';
                                  e.target.style.transform = 'translateX(0)';
                                }}
                              >
                                <span style={dotStyle('#11998e')}></span>
                                <span style={{ fontWeight: '500', color: '#2d3748' }}>{subCat.subCategory}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Category Input */}
                  <div className="mb-4">
                    <label className="form-label fw-semibold text-dark mb-3" style={{fontSize: '16px'}}>
                      <span style={dotStyle('#a0522d')}></span>
                      Add Category
                    </label>
                    <input
                      type="text"
                      className="form-control form-control-lg"
                      value={formData.category}
                      onChange={(e) => handleInputChange('category', e.target.value)}
                      placeholder="Enter main category name"
                      style={inputStyle}
                      onFocus={(e) => Object.assign(e.target.style, inputFocusStyle)}
                      onBlur={(e) => e.target.style.borderColor = '#e9ecef'}
                      disabled={loading}
                    />
                  </div>

                  {/* Sub Category Input */}
                  <div className="mb-4">
                    <label className="form-label fw-semibold text-dark mb-3" style={{fontSize: '16px'}}>
                      <span style={dotStyle('#d2691e')}></span>
                      Add Sub Category
                    </label>
                    <input
                      type="text"
                      className="form-control form-control-lg"
                      value={formData.subCategory}
                      onChange={(e) => handleInputChange('subCategory', e.target.value)}
                      placeholder="Enter sub category name"
                      style={inputStyle}
                      onFocus={(e) => Object.assign(e.target.style, inputFocusStyle)}
                      onBlur={(e) => e.target.style.borderColor = '#e9ecef'}
                      disabled={loading}
                    />
                  </div>

                  {/* Sub Category 2 Input */}
                  <div className="mb-4">
                    <label className="form-label fw-semibold text-dark mb-3" style={{fontSize: '16px'}}>
                      <span style={dotStyle('#daa520')}></span>
                      Add Sub Category 2 (Optional)
                    </label>
                    <input
                      type="text"
                      className="form-control form-control-lg"
                      value={formData.subCategory2}
                      onChange={(e) => handleInputChange('subCategory2', e.target.value)}
                      placeholder="Enter second sub category name (optional)"
                      style={inputStyle}
                      onFocus={(e) => Object.assign(e.target.style, inputFocusStyle)}
                      onBlur={(e) => e.target.style.borderColor = '#e9ecef'}
                      disabled={loading}
                    />
                  </div>

                  {/* Save Button */}
                  <div className="d-grid gap-2 mt-5">
                    <button
                      type="button"
                      className="btn btn-lg"
                      onClick={handleSave}
                      disabled={!isFormValid || loading}
                      style={{
                        ...buttonStyle,
                        opacity: (isFormValid && !loading) ? 1 : 0.6,
                        background: (isFormValid && !loading) ? 'linear-gradient(135deg, #8b4513 0%, #a0522d 50%, #d2691e 100%)' : '#6c757d'
                      }}
                      onMouseEnter={(e) => {
                        if (isFormValid && !loading) {
                          Object.assign(e.target.style, buttonHoverStyle);
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (isFormValid && !loading) {
                          e.target.style.transform = 'scale(1)';
                          e.target.style.boxShadow = 'none';
                        }
                      }}
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                          Saving...
                        </>
                      ) : (
                        isFormValid ? 'Save Categories' : 'Fill required fields to save'
                      )}
                    </button>
                  </div>
                  
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}