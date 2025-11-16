import React, { useState, useEffect } from 'react';
import { MapPin, Plus, Home, Building, Loader, Edit2, X } from 'lucide-react';
import { toast } from 'react-toastify';
import API_BASE_URL from './ApiConfig';

const AddressSection = ({ 
    selectedAddressId, 
    setSelectedAddressId, 
    onAddressesChange 
}) => {
    const [userAddresses, setUserAddresses] = useState([]);
    const [showAddAddressForm, setShowAddAddressForm] = useState(false);
    const [savingAddress, setSavingAddress] = useState(false);
    const [fetchingLocation, setFetchingLocation] = useState(false);
    const [editingAddressId, setEditingAddressId] = useState(null);
    const [updatingAddress, setUpdatingAddress] = useState(false);
    
    // Get user info from localStorage
    const userInfo = JSON.parse(localStorage.getItem('user')) || {};
    const userPhone = localStorage.getItem('userPhone');

    // New address form state
    const [newAddress, setNewAddress] = useState({
        addressLine1: '',
        addressLine2: '',
        pincode: '',
        district: '',
        state: '',
        alternativePhone: '',
        addressType: 'home'
    });

    // Edit address form state
    const [editAddress, setEditAddress] = useState({
        addressLine1: '',
        addressLine2: '',
        pincode: '',
        district: '',
        state: '',
        alternativePhone: '',
        addressType: 'home'
    });

    // Fetch user addresses
    const fetchUserAddresses = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/users/addresses?phone=${userPhone}`);
            const data = await response.json();
            
            if (data.success) {
                setUserAddresses(data.addresses || []);
                // Auto-select first address if available and no address is currently selected
                if (data.addresses && data.addresses.length > 0 && !selectedAddressId) {
                    setSelectedAddressId(data.addresses[0]._id);
                } else if (data.addresses && data.addresses.length === 0) {
                    setShowAddAddressForm(true);
                }
                
                // Notify parent component about addresses change
                if (onAddressesChange) {
                    onAddressesChange(data.addresses || []);
                }
            }
        } catch (error) {
            console.error('Error fetching addresses:', error);
            toast.error('Failed to fetch addresses');
        }
    };

    // Fetch location details by pincode
    const fetchLocationByPincode = async (pincode, isEdit = false) => {
        if (pincode.length !== 6) return;
        
        setFetchingLocation(true);
        try {
            const response = await fetch(`https://api.postalpincode.in/pincode/${pincode}`);
            const data = await response.json();
            
            if (data[0].Status === 'Success' && data[0].PostOffice.length > 0) {
                const location = data[0].PostOffice[0];
                if (isEdit) {
                    setEditAddress(prev => ({
                        ...prev,
                        district: location.District,
                        state: location.State
                    }));
                } else {
                    setNewAddress(prev => ({
                        ...prev,
                        district: location.District,
                        state: location.State
                    }));
                }
            } else {
                toast.error('Invalid pincode or location not found');
            }
        } catch (error) {
            console.error('Error fetching location:', error);
            toast.error('Failed to fetch location details');
        } finally {
            setFetchingLocation(false);
        }
    };

    // Handle pincode change for new address
    const handlePincodeChange = (e) => {
        const pincode = e.target.value.replace(/\D/g, '').slice(0, 6);
        setNewAddress(prev => ({
            ...prev,
            pincode,
            district: '',
            state: ''
        }));
        
        if (pincode.length === 6) {
            fetchLocationByPincode(pincode);
        }
    };

    // Handle pincode change for edit address
    const handleEditPincodeChange = (e) => {
        const pincode = e.target.value.replace(/\D/g, '').slice(0, 6);
        setEditAddress(prev => ({
            ...prev,
            pincode,
            district: '',
            state: ''
        }));
        
        if (pincode.length === 6) {
            fetchLocationByPincode(pincode, true);
        }
    };

    // Save new address
    const saveAddress = async () => {
        // Validation
        if (!newAddress.addressLine1.trim() || !newAddress.pincode.trim() || !newAddress.district.trim() || !newAddress.state.trim()) {
            toast.error('Please fill all required fields');
            return;
        }

        if (newAddress.pincode.length !== 6) {
            toast.error('Please enter a valid 6-digit pincode');
            return;
        }

        if (userAddresses.length >= 4) {
            toast.error('Maximum 4 addresses allowed');
            return;
        }

        setSavingAddress(true);
        try {            
            // Call the API to save address
            const response = await fetch(`${API_BASE_URL}/api/users/addresses`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    userPhone,
                    address: newAddress
                })
            });

            const data = await response.json();
            
            if (data.success) {
                // Show success toast
                toast.success('Address added successfully!');
                
                // Reset form
                setShowAddAddressForm(false);
                setNewAddress({
                    addressLine1: '',
                    addressLine2: '',
                    pincode: '',
                    district: '',
                    state: '',
                    alternativePhone: '',
                    addressType: 'home'
                });
                
                // Refresh addresses list
                await fetchUserAddresses();
            } else {
                toast.error(data.message || 'Failed to save address');
            }
        } catch (error) {
            console.error('Error saving address:', error);
            toast.error('Failed to save address. Please try again.');
        } finally {
            setSavingAddress(false);
        }
    };

    // Start editing an address
    const startEditAddress = (address) => {
        setEditingAddressId(address._id);
        setEditAddress({
            addressLine1: address.addressLine1,
            addressLine2: address.addressLine2 || '',
            pincode: address.pincode,
            district: address.district,
            state: address.state,
            alternativePhone: address.alternativePhone || '',
            addressType: address.addressType
        });
    };

    // Update existing address
    const updateAddress = async () => {
        // Validation
        if (!editAddress.addressLine1.trim() || !editAddress.pincode.trim() || !editAddress.district.trim() || !editAddress.state.trim()) {
            toast.error('Please fill all required fields');
            return;
        }

        if (editAddress.pincode.length !== 6) {
            toast.error('Please enter a valid 6-digit pincode');
            return;
        }

        setUpdatingAddress(true);
        try {
            // Call the API to update address
            const response = await fetch(`${API_BASE_URL}/api/users/addresses`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    userPhone,
                    addressId: editingAddressId,
                    address: editAddress
                })
            });

            const data = await response.json();
            
            if (data.success) {
                // Show success toast
                toast.success('Address updated successfully!');
                
                // Reset edit state
                setEditingAddressId(null);
                setEditAddress({
                    addressLine1: '',
                    addressLine2: '',
                    pincode: '',
                    district: '',
                    state: '',
                    alternativePhone: '',
                    addressType: 'home'
                });
                
                // Refresh addresses list
                await fetchUserAddresses();
            } else {
                toast.error(data.message || 'Failed to update address');
            }
        } catch (error) {
            console.error('Error updating address:', error);
            toast.error('Failed to update address. Please try again.');
        } finally {
            setUpdatingAddress(false);
        }
    };

    // Cancel editing
    const cancelEdit = () => {
        setEditingAddressId(null);
        setEditAddress({
            addressLine1: '',
            addressLine2: '',
            pincode: '',
            district: '',
            state: '',
            alternativePhone: '',
            addressType: 'home'
        });
    };

    // Format address for display
    const formatAddress = (address) => {
        return `${address.addressLine1}, ${address.addressLine2 ? address.addressLine2 + ', ' : ''}${address.district}, ${address.state} - ${address.pincode}`;
    };

    useEffect(() => {
        fetchUserAddresses();
    }, []);

    return (
        <div className="card shadow-sm mb-4">
            <div className="card-header bg-white">
                <div className="d-flex justify-content-between align-items-center">
                    <h5 className="mb-0">
                        <MapPin size={20} className="me-2" />
                        Delivery Address
                    </h5>
                    {userAddresses.length < 4 && (
                        <button
                            type="button"
                            className="btn btn-outline-primary btn-sm"
                            onClick={() => setShowAddAddressForm(!showAddAddressForm)}
                        >
                            <Plus size={16} className="me-1" />
                            Add Address
                        </button>
                    )}
                </div>
            </div>
            <div className="card-body">
                {/* User Info */}
                <div className="user-info mb-3">
                    <h6 className="mb-1">{userInfo.name || 'User'}</h6>
                    <p className="text-muted mb-0">{userPhone}</p>
                </div>

                {/* Add Address Form */}
                {showAddAddressForm && (
                    <div className="add-address-form mb-4 p-3 border rounded">
                        <h6 className="mb-3">Add New Address</h6>
                        <div className="row">
                            <div className="col-md-6 mb-3">
                                <label className="form-label">Address Line 1 *</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    value={newAddress.addressLine1}
                                    onChange={(e) => setNewAddress(prev => ({ ...prev, addressLine1: e.target.value }))}
                                    placeholder="House/Flat No, Street Name"
                                />
                            </div>
                            <div className="col-md-6 mb-3">
                                <label className="form-label">Address Line 2 (Optional)</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    value={newAddress.addressLine2}
                                    onChange={(e) => setNewAddress(prev => ({ ...prev, addressLine2: e.target.value }))}
                                    placeholder="Landmark, Area"
                                />
                            </div>
                            <div className="col-md-4 mb-3">
                                <label className="form-label">Pincode *</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    value={newAddress.pincode}
                                    onChange={handlePincodeChange}
                                    placeholder="6-digit pincode"
                                    maxLength="6"
                                />
                            </div>
                            <div className="col-md-4 mb-3">
                                <label className="form-label">District *</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    value={newAddress.district}
                                    readOnly
                                    placeholder="Auto-filled"
                                />
                                {fetchingLocation && (
                                    <small className="text-muted">Fetching location...</small>
                                )}
                            </div>
                            <div className="col-md-4 mb-3">
                                <label className="form-label">State *</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    value={newAddress.state}
                                    readOnly
                                    placeholder="Auto-filled"
                                />
                            </div>
                            <div className="col-md-6 mb-3">
                                <label className="form-label">Alternative Phone (Optional)</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    value={newAddress.alternativePhone}
                                    onChange={(e) => setNewAddress(prev => ({ ...prev, alternativePhone: e.target.value.replace(/\D/g, '').slice(0, 10) }))}
                                    placeholder="10-digit phone number"
                                    maxLength="10"
                                />
                            </div>
                            <div className="col-md-6 mb-3">
                                <label className="form-label">Address Type</label>
                                <div className="d-flex gap-3">
                                    <div className="form-check">
                                        <input
                                            className="form-check-input"
                                            type="radio"
                                            name="addressType"
                                            id="home"
                                            value="home"
                                            checked={newAddress.addressType === 'home'}
                                            onChange={(e) => setNewAddress(prev => ({ ...prev, addressType: e.target.value }))}
                                        />
                                        <label className="form-check-label" htmlFor="home">
                                            <Home size={16} className="me-1" />
                                            Home
                                        </label>
                                    </div>
                                    <div className="form-check">
                                        <input
                                            className="form-check-input"
                                            type="radio"
                                            name="addressType"
                                            id="office"
                                            value="office"
                                            checked={newAddress.addressType === 'office'}
                                            onChange={(e) => setNewAddress(prev => ({ ...prev, addressType: e.target.value }))}
                                        />
                                        <label className="form-check-label" htmlFor="office">
                                            <Building size={16} className="me-1" />
                                            Office
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="d-flex gap-2">
                            <button
                                type="button"
                                className="btn btn-primary"
                                onClick={saveAddress}
                                disabled={savingAddress}
                            >
                                {savingAddress ? (
                                    <>
                                        <Loader size={16} className="me-1 animate-spin" />
                                        Saving...
                                    </>
                                ) : (
                                    'Save Address'
                                )}
                            </button>
                            <button
                                type="button"
                                className="btn btn-outline-secondary"
                                onClick={() => setShowAddAddressForm(false)}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                )}

                {/* Existing Addresses */}
                {userAddresses.length > 0 ? (
                    <div className="addresses-list">
                        {userAddresses.map(address => (
                            <div key={address._id} className="mb-3">
                                {editingAddressId === address._id ? (
                                    // Edit Form
                                    <div className="edit-address-form p-3 border rounded border-warning">
                                        <h6 className="mb-3 text-warning">Edit Address</h6>
                                        <div className="row">
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">Address Line 1 *</label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    value={editAddress.addressLine1}
                                                    onChange={(e) => setEditAddress(prev => ({ ...prev, addressLine1: e.target.value }))}
                                                    placeholder="House/Flat No, Street Name"
                                                />
                                            </div>
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">Address Line 2 (Optional)</label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    value={editAddress.addressLine2}
                                                    onChange={(e) => setEditAddress(prev => ({ ...prev, addressLine2: e.target.value }))}
                                                    placeholder="Landmark, Area"
                                                />
                                            </div>
                                            <div className="col-md-4 mb-3">
                                                <label className="form-label">Pincode *</label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    value={editAddress.pincode}
                                                    onChange={handleEditPincodeChange}
                                                    placeholder="6-digit pincode"
                                                    maxLength="6"
                                                />
                                            </div>
                                            <div className="col-md-4 mb-3">
                                                <label className="form-label">District *</label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    value={editAddress.district}
                                                    readOnly
                                                    placeholder="Auto-filled"
                                                />
                                                {fetchingLocation && (
                                                    <small className="text-muted">Fetching location...</small>
                                                )}
                                            </div>
                                            <div className="col-md-4 mb-3">
                                                <label className="form-label">State *</label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    value={editAddress.state}
                                                    readOnly
                                                    placeholder="Auto-filled"
                                                />
                                            </div>
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">Alternative Phone (Optional)</label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    value={editAddress.alternativePhone}
                                                    onChange={(e) => setEditAddress(prev => ({ ...prev, alternativePhone: e.target.value.replace(/\D/g, '').slice(0, 10) }))}
                                                    placeholder="10-digit phone number"
                                                    maxLength="10"
                                                />
                                            </div>
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">Address Type</label>
                                                <div className="d-flex gap-3">
                                                    <div className="form-check">
                                                        <input
                                                            className="form-check-input"
                                                            type="radio"
                                                            name="editAddressType"
                                                            id="editHome"
                                                            value="home"
                                                            checked={editAddress.addressType === 'home'}
                                                            onChange={(e) => setEditAddress(prev => ({ ...prev, addressType: e.target.value }))}
                                                        />
                                                        <label className="form-check-label" htmlFor="editHome">
                                                            <Home size={16} className="me-1" />
                                                            Home
                                                        </label>
                                                    </div>
                                                    <div className="form-check">
                                                        <input
                                                            className="form-check-input"
                                                            type="radio"
                                                            name="editAddressType"
                                                            id="editOffice"
                                                            value="office"
                                                            checked={editAddress.addressType === 'office'}
                                                            onChange={(e) => setEditAddress(prev => ({ ...prev, addressType: e.target.value }))}
                                                        />
                                                        <label className="form-check-label" htmlFor="editOffice">
                                                            <Building size={16} className="me-1" />
                                                            Office
                                                        </label>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="d-flex gap-2">
                                            <button
                                                type="button"
                                                className="btn btn-success"
                                                onClick={updateAddress}
                                                disabled={updatingAddress}
                                            >
                                                {updatingAddress ? (
                                                    <>
                                                        <Loader size={16} className="me-1 animate-spin" />
                                                        Updating...
                                                    </>
                                                ) : (
                                                    'Update Address'
                                                )}
                                            </button>
                                            <button
                                                type="button"
                                                className="btn btn-outline-secondary"
                                                onClick={cancelEdit}
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    // Address Display
                                    <div
                                        className={`address-item p-3 border rounded cursor-pointer ${
                                            selectedAddressId === address._id ? 'border-primary bg-light' : ''
                                        }`}
                                        onClick={() => setSelectedAddressId(address._id)}
                                    >
                                        <div className="d-flex justify-content-between">
                                            <div className="flex-grow-1">
                                                <div className="d-flex align-items-center mb-2">
                                                    <input
                                                        type="radio"
                                                        name="selectedAddress"
                                                        checked={selectedAddressId === address._id}
                                                        onChange={() => setSelectedAddressId(address._id)}
                                                        className="me-2"
                                                    />
                                                    <span className="address-type-badge">
                                                        {address.addressType === 'home' ? (
                                                            <><Home size={14} className="me-1" />Home</>
                                                        ) : (
                                                            <><Building size={14} className="me-1" />Office</>
                                                        )}
                                                    </span>
                                                </div>
                                                <p className="mb-1">{formatAddress(address)}</p>
                                                {address.alternativePhone && (
                                                    <p className="text-muted mb-0">Alt: {address.alternativePhone}</p>
                                                )}
                                            </div>
                                            <div className="d-flex align-items-start">
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-warning btn-sm"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        startEditAddress(address);
                                                    }}
                                                >
                                                    <Edit2 size={14} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    !showAddAddressForm && (
                        <div className="text-center py-4">
                            <MapPin size={48} className="text-muted mb-2" />
                            <p className="text-muted">No addresses found</p>
                            <button
                                type="button"
                                className="btn btn-primary"
                                onClick={() => setShowAddAddressForm(true)}
                            >
                                <Plus size={16} className="me-1" />
                                Add Your First Address
                            </button>
                        </div>
                    )
                )}
            </div>
        </div>
    );
};

export default AddressSection;