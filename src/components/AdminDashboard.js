import React, { useState } from 'react';
import {
  BookOpen,
  LogOut,
  Plus,
  FolderPlus,
  HelpCircle
} from 'lucide-react';
import { useNavigate } from "react-router-dom";
import logo from "../images/logo-1.png"

const BookstoreAdminDashboard = () => {
  const [activeButton, setActiveButton] = useState(null);
  const [showLogoutPopup, setShowLogoutPopup] = useState(false);
  const [hoveredButton, setHoveredButton] = useState(null);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("isAuthenticated");
    setShowLogoutPopup(false);
    navigate("/");
  };

  const dashboardButtons = [
    { 
      id: 1, 
      title: 'Add Category', 
      icon: <FolderPlus size={28} />, 
      color: '#8b4513',
      description: 'Manage book categories'
    },
    { 
      id: 2, 
      title: 'Add Book', 
      icon: <BookOpen size={28} />, 
      color: '#a0522d',
      description: 'Add new books to inventory'
    },
    { 
      id: 3, 
      title: 'Queries', 
      icon: <HelpCircle size={28} />, 
      color: '#a0522d',
      description: 'Help Requests'
    },
  ];

  const handleButtonClick = (id, title) => {
    setActiveButton(id);
    console.log(`Button clicked: ${title}`);
    switch (id) {
      case 1:
        navigate("/category");
        break;
      case 2:
        navigate("/addbookform");
        break;
      case 3:
        navigate("/queries");
        break;
      default:
        break;
    }
  };

  const handleMouseEnter = (buttonId) => {
    setHoveredButton(buttonId);
  };

  const handleMouseLeave = () => {
    setHoveredButton(null);
  };

  const getButtonStyle = (button) => {
    const isHovered = hoveredButton === button.id;
    const isActive = activeButton === button.id;
    
    return {
      position: 'relative',
      width: '100%',
      background: isHovered ? 'linear-gradient(135deg, #fff 0%, #f8f5f0 100%)' : '#fff',
      border: `3px solid ${isHovered || isActive ? button.color : '#e8e2d4'}`,
      padding: '2.5rem 2rem',
      borderRadius: '20px',
      cursor: 'pointer',
      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
      boxShadow: isHovered 
        ? `0 20px 50px rgba(139, 69, 19, 0.25), 0 0 0 1px ${button.color}20`
        : '0 8px 25px rgba(139, 69, 19, 0.1)',
      transform: isHovered ? 'translateY(-12px) scale(1.02)' : 'translateY(0) scale(1)',
      overflow: 'hidden',
      backdropFilter: 'blur(10px)',
      outline: 'none'
    };
  };

  const getIconContainerStyle = (button) => {
    const isHovered = hoveredButton === button.id;
    
    return {
      background: isHovered 
        ? `linear-gradient(135deg, ${button.color}, ${button.color}dd)`
        : 'linear-gradient(135deg, #f4e4bc, #deb887)',
      padding: '1.5rem',
      borderRadius: '50%',
      border: `3px solid ${isHovered ? '#fff' : button.color}`,
      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
      boxShadow: isHovered 
        ? `0 10px 30px ${button.color}40, 0 0 20px ${button.color}20`
        : '0 6px 20px rgba(139, 69, 19, 0.2)',
      transform: isHovered ? 'scale(1.15) rotate(5deg)' : 'scale(1) rotate(0deg)',
      color: isHovered ? '#fff' : button.color,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    };
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f5f3f0 0%, #e8e2d4 100%)',
      fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
    }}>
      {/* Add keyframes animation */}
      <style>{`
        @keyframes pulse {
          0% {
            box-shadow: 0 0 0 0 rgba(139, 69, 19, 0.7);
          }
          70% {
            box-shadow: 0 0 0 10px rgba(139, 69, 19, 0);
          }
          100% {
            box-shadow: 0 0 0 0 rgba(139, 69, 19, 0);
          }
        }

        @keyframes activePulse {
          0% {
            opacity: 0.5;
          }
          50% {
            opacity: 0.2;
          }
          100% {
            opacity: 0.5;
          }
        }

        @keyframes shimmer {
          0% {
            background-position: -468px 0;
          }
          100% {
            background-position: 468px 0;
          }
        }

        @keyframes glow {
          0%, 100% {
            box-shadow: 0 0 20px rgba(139, 69, 19, 0.3);
          }
          50% {
            box-shadow: 0 0 30px rgba(139, 69, 19, 0.6);
          }
        }
      `}</style>
      
      {/* Navbar */}
      <nav style={{
        background: 'linear-gradient(135deg, #8b4513 0%, #a0522d 50%, #d2691e 100%)',
        padding: '1.5rem 2rem',
        borderBottom: '3px solid #654321',
        boxShadow: '0 4px 20px rgba(139, 69, 19, 0.3)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        color: '#fff',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute',
          top: 0,
          left: '-100%',
          width: '100%',
          height: '100%',
          background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent)',
          animation: 'shimmer 3s infinite',
        }}></div>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          zIndex: 2,
        }}>
          <img 
            src={logo} 
            alt='Logo' 
            style={{
              height: '70px',
              width: '70px',
              borderRadius: '50%',
              border: '3px solid #fff',
              boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)',
              transition: 'transform 0.3s ease',
            }}
          />
          <span style={{
            fontSize: '1.8rem',
            fontWeight: '700',
            color: '#fff',
            letterSpacing: '0.5px',
            textShadow: '2px 2px 4px rgba(0, 0, 0, 0.3)',
            lineHeight: '1.2',
          }}>
            Venkateshwara<br />
            <span style={{ fontSize: '1.2rem', opacity: 0.9 }}>Online Book House</span>
          </span>
        </div>

        <span style={{
          fontSize: '2.2rem',
          fontWeight: '800',
          color: '#fff',
          letterSpacing: '2px',
          textTransform: 'uppercase',
          textShadow: '3px 3px 6px rgba(0, 0, 0, 0.4)',
          background: 'linear-gradient(45deg, #fff, #f4e4bc)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          marginRight: '100px',
          transition: 'transform 0.3s ease',
          zIndex: 2,
          cursor: 'default'
        }}>
          Admin Dashboard
        </span>

        <button 
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.7rem',
            padding: '0.8rem 2rem',
            fontSize: '1rem',
            fontWeight: '600',
            background: 'linear-gradient(135deg, #d2691e, #cd853f)',
            color: '#fff',
            border: '2px solid rgba(255, 255, 255, 0.3)',
            borderRadius: '50px',
            boxShadow: '0 6px 20px rgba(210, 105, 30, 0.4)',
            transition: 'all 0.3s ease',
            cursor: 'pointer',
            zIndex: 2,
          }}
          onClick={() => setShowLogoutPopup(true)}
          onMouseEnter={(e) => {
            e.target.style.transform = 'translateY(-3px)';
            e.target.style.boxShadow = '0 8px 25px rgba(210, 105, 30, 0.6)';
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = 'translateY(0)';
            e.target.style.boxShadow = '0 6px 20px rgba(210, 105, 30, 0.4)';
          }}
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </nav>

      {/* Main Content */}
      <div style={{ padding: '3rem 2rem' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '2.5rem',
          maxWidth: '1400px',
          margin: '0 auto',
        }}>
          {dashboardButtons.map((button) => (
            <button
              key={button.id}
              style={getButtonStyle(button)}
              onClick={() => handleButtonClick(button.id, button.title)}
              onMouseEnter={() => handleMouseEnter(button.id)}
              onMouseLeave={handleMouseLeave}
            >
              {/* Hover Background Effect */}
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: `linear-gradient(135deg, ${button.color}08, ${button.color}15)`,
                opacity: hoveredButton === button.id ? 1 : 0,
                transition: 'opacity 0.3s ease',
                borderRadius: '17px',
                zIndex: 1
              }}></div>

              {/* Active Pulse Effect */}
              {activeButton === button.id && (
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  backgroundColor: button.color,
                  opacity: 0.1,
                  animation: 'activePulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                  borderRadius: '17px',
                  zIndex: 1
                }}></div>
              )}

              {/* Button Content */}
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '1.5rem',
                position: 'relative',
                zIndex: 2,
              }}>
                <div style={getIconContainerStyle(button)}>
                  {button.icon}
                </div>
                
                <div style={{ textAlign: 'center' }}>
                  <h3 style={{
                    fontSize: '1.4rem',
                    fontWeight: '700',
                    color: hoveredButton === button.id ? button.color : '#8b4513',
                    margin: '0 0 0.5rem 0',
                    lineHeight: '1.3',
                    letterSpacing: '0.5px',
                    transition: 'color 0.3s ease',
                  }}>
                    {button.title}
                  </h3>
                  
                  <p style={{
                    fontSize: '0.95rem',
                    color: hoveredButton === button.id ? '#8b4513' : '#a0522d',
                    margin: 0,
                    fontWeight: '500',
                    opacity: hoveredButton === button.id ? 1 : 0.8,
                    transition: 'all 0.3s ease',
                  }}>
                    {button.description}
                  </p>
                </div>
              </div>

              {/* Glowing Border Effect on Hover */}
              {hoveredButton === button.id && (
                <div style={{
                  position: 'absolute',
                  inset: '-2px',
                  background: `linear-gradient(45deg, ${button.color}, transparent, ${button.color})`,
                  borderRadius: '22px',
                  zIndex: 0,
                  animation: 'glow 2s ease-in-out infinite',
                }}></div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Logout Confirmation Popup */}
      {showLogoutPopup && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'rgba(139, 69, 19, 0.8)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000,
          backdropFilter: 'blur(5px)',
        }}>
          <div style={{
            background: 'linear-gradient(135deg, #fff, #f4e4bc)',
            padding: '3rem',
            borderRadius: '20px',
            boxShadow: '0 20px 60px rgba(139, 69, 19, 0.4)',
            textAlign: 'center',
            border: '3px solid #d2691e',
            minWidth: '400px',
          }}>
            <h3 style={{
              color: '#8b4513',
              fontSize: '1.5rem',
              fontWeight: '700',
              marginBottom: '2rem',
            }}>
              Are you sure you want to logout?
            </h3>
            
            <div style={{
              display: 'flex',
              gap: '1rem',
              justifyContent: 'center',
            }}>
              <button 
                style={{
                  padding: '0.8rem 2rem',
                  border: 'none',
                  borderRadius: '50px',
                  fontSize: '1rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  background: 'linear-gradient(135deg, #dc3545, #c82333)',
                  color: 'white',
                  boxShadow: '0 4px 15px rgba(220, 53, 69, 0.3)',
                }}
                onClick={handleLogout}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 6px 20px rgba(220, 53, 69, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 4px 15px rgba(220, 53, 69, 0.3)';
                }}
              >
                Yes, Logout
              </button>
              
              <button 
                style={{
                  padding: '0.8rem 2rem',
                  border: 'none',
                  borderRadius: '50px',
                  fontSize: '1rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  background: 'linear-gradient(135deg, #6c757d, #5a6268)',
                  color: 'white',
                  boxShadow: '0 4px 15px rgba(108, 117, 125, 0.3)',
                }}
                onClick={() => setShowLogoutPopup(false)}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 6px 20px rgba(108, 117, 125, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 4px 15px rgba(108, 117, 125, 0.3)';
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookstoreAdminDashboard;