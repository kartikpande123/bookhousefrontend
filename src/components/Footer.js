import React from 'react';
import { 
  Phone, 
  Mail, 
  Clock, 
  ExternalLink, 
  Shield, 
  FileText, 
  Users, 
  MessageCircle,
  HelpCircle,
  Facebook,
  Twitter,
  Instagram,
  Youtube,
  ArrowRight,
  PackageCheck
} from 'lucide-react';
import logo from "../images/logo-1.png"

export default function Footer() {
  const footerStyle = {
    background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
    color: '#ffffff',
    padding: '80px 0 0 0',
    fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    position: 'relative',
    overflow: 'hidden'
  };

  const overlayStyle = {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0, 0, 0, 0.1)',
    zIndex: 1
  };

  const containerStyle = {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 20px',
    position: 'relative',
    zIndex: 2
  };

  const logoSectionStyle = {
    marginBottom: '40px'
  };

  const logoContainerStyle = {
    display: 'flex',
    alignItems: 'center',
    marginBottom: '25px'
  };

  const logoImageStyle = {
    width: '80px',
    height: '80px',
    borderRadius: '20px',
    marginRight: '20px',
    border: '3px solid rgba(255, 255, 255, 0.2)',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    backdropFilter: 'blur(10px)',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)'
  };

  const brandNameStyle = {
    fontSize: '24px',
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: '5px',
    textShadow: '0 2px 4px rgba(0, 0, 0, 0.3)'
  };

  const brandTaglineStyle = {
    fontSize: '14px',
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '400'
  };

  const brandTextStyle = {
    fontSize: '15px',
    color: 'rgba(255, 255, 255, 0.85)',
    lineHeight: '1.7',
    maxWidth: '320px',
    fontWeight: '400'
  };

  const sectionTitleStyle = {
    fontSize: '20px',
    fontWeight: '700',
    marginBottom: '25px',
    color: '#ffffff',
    position: 'relative',
    paddingBottom: '12px'
  };

  const sectionTitleAfterStyle = {
    content: '""',
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: '40px',
    height: '3px',
    background: 'linear-gradient(90deg, #ffffff, rgba(255, 255, 255, 0.3))',
    borderRadius: '2px'
  };

  const linkContainerStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  };

  const linkStyle = {
    color: 'rgba(255, 255, 255, 0.8)',
    textDecoration: 'none',
    display: 'flex',
    alignItems: 'center',
    transition: 'all 0.3s ease',
    fontSize: '15px',
    fontWeight: '400',
    padding: '8px 0',
    borderRadius: '6px',
    position: 'relative'
  };

  const supportItemStyle = {
    display: 'flex',
    alignItems: 'flex-start',
    marginBottom: '20px',
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: '15px',
    padding: '12px 0',
    borderRadius: '8px'
  };

  const iconContainerStyle = {
    width: '40px',
    height: '40px',
    borderRadius: '10px',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: '15px',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255, 255, 255, 0.2)'
  };

  const socialMediaStyle = {
    display: 'flex',
    gap: '15px',
    marginTop: '25px'
  };

  const socialIconStyle = {
    width: '45px',
    height: '45px',
    borderRadius: '12px',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#ffffff',
    transition: 'all 0.3s ease',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    backdropFilter: 'blur(10px)',
    cursor: 'pointer'
  };

  const copyrightSectionStyle = {
    borderTop: '1px solid rgba(255, 255, 255, 0.15)',
    marginTop: '60px',
    padding: '30px 0',
    textAlign: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    backdropFilter: 'blur(10px)'
  };

  const copyrightStyle = {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: '14px',
    fontWeight: '400',
    margin: 0
  };

  const [hoveredLink, setHoveredLink] = React.useState(null);
  const [hoveredSocial, setHoveredSocial] = React.useState(null);

  const usefulLinks = [
    { name: 'About Us', icon: Users },
    { name: 'Contact Us', icon: MessageCircle },
    { name: 'Terms & Conditions', icon: FileText },
    { name: 'Privacy Policy', icon: Shield },
    { name: 'FAQs', icon: HelpCircle },
    { name: 'Bulk Order', icon: PackageCheck } // Added Bulk Order
  ];

  const socialLinks = [
    { name: 'Facebook', icon: Facebook },
    { name: 'Twitter', icon: Twitter },
    { name: 'Instagram', icon: Instagram },
    { name: 'YouTube', icon: Youtube }
  ];

  return (
    <footer style={footerStyle}>
      <div style={overlayStyle}></div>
      <div style={containerStyle}>
        <div className="row">
          {/* Left Side - Logo and Brand */}
          <div className="col-lg-4 col-md-12">
            <div style={logoSectionStyle}>
              <div style={logoContainerStyle}>
                <img 
                  src={logo} 
                  alt="Company Logo" 
                  style={logoImageStyle}
                />
                <div>
                  <div style={brandNameStyle}>BookHouse</div>
                  <div style={brandTaglineStyle}>Online Book Store</div>
                </div>
              </div>
              <div style={brandTextStyle}>
                Your trusted ecommerce partner providing quality products and exceptional service. 
                We're committed to delivering the best shopping experience for our customers.
              </div>
              <div style={socialMediaStyle}>
                {socialLinks.map((social, index) => {
                  const IconComponent = social.icon;
                  return (
                    <div
                      key={index}
                      style={{
                        ...socialIconStyle,
                        transform: hoveredSocial === `social-${index}` ? 'translateY(-3px)' : 'translateY(0)',
                        backgroundColor: hoveredSocial === `social-${index}` ? 'rgba(255, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.1)'
                      }}
                      onMouseEnter={() => setHoveredSocial(`social-${index}`)}
                      onMouseLeave={() => setHoveredSocial(null)}
                    >
                      <IconComponent size={20} />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Side - Links and Support */}
          <div className="col-lg-8 col-md-12">
            <div className="row">
              {/* Useful Links */}
              <div className="col-md-6">
                <div style={{ position: 'relative' }}>
                  <h4 style={sectionTitleStyle}>
                    Useful Links
                    <div style={sectionTitleAfterStyle}></div>
                  </h4>
                </div>
                <div style={linkContainerStyle}>
                  {usefulLinks.map((link, index) => {
                    const IconComponent = link.icon;
                    return (
                      <a
                        key={index}
                        href="#"
                        style={{
                          ...linkStyle,
                          color: hoveredLink === `link-${index}` ? '#ffffff' : 'rgba(255, 255, 255, 0.8)',
                          transform: hoveredLink === `link-${index}` ? 'translateX(8px)' : 'translateX(0)',
                          backgroundColor: hoveredLink === `link-${index}` ? 'rgba(255, 255, 255, 0.1)' : 'transparent'
                        }}
                        onMouseEnter={() => setHoveredLink(`link-${index}`)}
                        onMouseLeave={() => setHoveredLink(null)}
                      >
                        <div style={iconContainerStyle}>
                          <IconComponent size={18} />
                        </div>
                        <span style={{ flex: 1 }}>{link.name}</span>
                        <ArrowRight 
                          size={16} 
                          style={{ 
                            opacity: hoveredLink === `link-${index}` ? 1 : 0,
                            transition: 'opacity 0.3s ease'
                          }} 
                        />
                      </a>
                    );
                  })}
                </div>
              </div>

              {/* Support */}
              <div className="col-md-6">
                <div style={{ position: 'relative' }}>
                  <h4 style={sectionTitleStyle}>
                    Support
                    <div style={sectionTitleAfterStyle}></div>
                  </h4>
                </div>
                <div>
                  <div style={supportItemStyle}>
                    <div style={iconContainerStyle}>
                      <Phone size={18} />
                    </div>
                    <div>
                      <div style={{ fontWeight: '600', color: '#ffffff', marginBottom: '4px' }}>Call Us</div>
                      <div style={{ fontSize: '16px', fontWeight: '500' }}>+919739255557</div>
                    </div>
                  </div>
                  <div style={supportItemStyle}>
                    <div style={iconContainerStyle}>
                      <Mail size={18} />
                    </div>
                    <div>
                      <div style={{ fontWeight: '600', color: '#ffffff', marginBottom: '4px' }}>Email Us</div>
                      <a 
                        href="mailto:cs@sapnaonline.com" 
                        style={{ 
                          color: '#ffffff', 
                          textDecoration: 'none',
                          fontSize: '16px',
                          fontWeight: '500'
                        }}
                      >
                        venkateshwaraonlinebookhouse.com
                      </a>
                    </div>
                  </div>
                  <div style={supportItemStyle}>
                    <div style={iconContainerStyle}>
                      <Clock size={18} />
                    </div>
                    <div>
                      <div style={{ fontWeight: '600', color: '#ffffff', marginBottom: '4px' }}>Business Hours</div>
                      <div style={{ fontSize: '14px', color: 'rgba(255, 255, 255, 0.8)', lineHeight: '1.4' }}>
                        9:30 AM to 6:30 PM<br />
                        <span style={{ fontSize: '13px' }}>(Monday - Saturday)</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div style={copyrightSectionStyle}>
          <p style={copyrightStyle}>
            &copy; 2025 Venkateshwara Online Book House. All rights reserved. 
          </p>
        </div>
      </div>

      {/* Bootstrap CSS */}
      <link 
        href="https://cdnjs.cloudflare.com/ajax/libs/bootstrap/5.3.0/css/bootstrap.min.css" 
        rel="stylesheet" 
      />
    </footer>
  );
}
