import React from 'react';
import logo from "../images/logo-1.png"
import "./Header.css"

const Header = () => {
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

  return (
    <>
      <header style={headerStyle}>
        {/* Main Header */}
        <div className="container-fluid px-4">
          <nav className="navbar navbar-expand-lg navbar-dark py-3">
            <div className="w-100 d-flex align-items-center justify-content-start">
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
            </div>
          </nav>
        </div>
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