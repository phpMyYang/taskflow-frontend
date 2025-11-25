import { useEffect, useState, useRef } from "react";
import { Navigate, Outlet, Link } from "react-router-dom";
import { useStateContext } from "../contexts/ContextProvider";
import api from "../api/axios";

// Icons
import { FaSearch, FaUser, FaHistory, FaSignOutAlt } from "react-icons/fa";

export default function DefaultLayout() {
  // 1. LAHAT NG HOOKS DAPAT NASA TAAS
  const { user, token, setUser, setToken, setSearchQuery } = useStateContext();
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  // 2. Hooks (useEffect)
  // Click Outside to Close Dropdown Logic
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownRef]);

  // Fetch User Data on Load
  useEffect(() => {
    if (token) { // Lagyan ng check para safe
        api.get('/user')
        .then(({ data }) => setUser(data))
        .catch(() => {
            setToken(null);
        });
    }
  }, [token]); // Add token dependency

  // 3. Helper Functions
  const onLogout = (ev) => {
    ev.preventDefault();
    api.post('/logout').then(() => {
      setUser({});
      setToken(null);
    });
  }

  const getInitials = (name) => {
    if (!name) return "U";
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  }

  // 4. DITO LANG PWEDENG MAG-REDIRECT (Pagkatapos ng lahat ng hooks)
  if (!token) {
    return <Navigate to="/login" />
  }

  return (
    <div className="d-flex flex-column min-vh-100">
      
      {/* --- NAVBAR --- */}
      <nav className="navbar-custom d-flex justify-content-between align-items-center sticky-top">
        
        {/* 1. LOGO & BRAND */}
        <Link to="/" className="d-flex align-items-center text-decoration-none gap-2">
            <img 
                src="https://cdn-icons-png.flaticon.com/512/906/906334.png" 
                alt="Logo" 
                style={{ width: '35px' }} 
            />
            <span className="fw-bold fs-5" style={{ color: 'var(--brand-primary)' }}>TaskFlow</span>
        </Link>

        {/* 2. SEARCH BAR */}
        <div className="search-wrapper d-none d-md-block">
            <FaSearch className="search-icon" />
            <input 
                type="text" 
                className="search-input" 
                placeholder="Search projects..." 
                onChange={(ev) => setSearchQuery(ev.target.value)}
            />
        </div>

        {/* 3. USER DROPDOWN */}
        <div className="position-relative" ref={dropdownRef}>
            <button 
                className="user-menu-btn"
                onClick={() => setShowDropdown(!showDropdown)}
            >
                {/* AVATAR LOGIC: Image vs Initials */}
                {user.avatar_url ? (
                    <img 
                        src={user.avatar_url} 
                        alt="Profile" 
                        className="rounded-circle object-fit-cover border"
                        style={{ width: '40px', height: '40px' }}
                    />
                ) : (
                    <div className="avatar-circle">
                        {getInitials(user?.name)}
                    </div>
                )}

                <div className="user-info">
                    <div className="user-name">{user?.name}</div>
                    <div className="user-email">{user?.email}</div>
                </div>
            </button>

            {/* DROPDOWN MENU */}
            {showDropdown && (
                <div className="custom-dropdown">
                    <div className="px-3 py-2 border-bottom mb-2 d-md-none">
                        <div className="fw-bold">{user?.name}</div>
                        <small className="text-muted">{user?.email}</small>
                    </div>
                    
                    <div className="dropdown-item">
                        <Link to="/profile" className="text-decoration-none text-dark d-flex align-items-center gap-2 w-100">
                            <FaUser /> My Profile
                        </Link>
                    </div>
                    <div className="dropdown-item">
                        <Link to="/activity-logs" className="text-decoration-none text-dark d-flex align-items-center gap-2 w-100">
                            <FaHistory /> Activity Logs
                        </Link>
                    </div>
                    <div className="dropdown-item text-danger border-top mt-1 pt-2" onClick={onLogout}>
                        <FaSignOutAlt /> Logout
                    </div>
                </div>
            )}
        </div>
      </nav>
      
      {/* --- MAIN CONTENT --- */}
      <main className="content-wrapper p-4">
        <Outlet />
      </main>

      {/* --- FIXED FOOTER --- */}
      <footer className="footer-custom">
        <div className="container">
            <span>&copy; 2025 <strong>TaskFlow</strong>. All Rights Reserved.</span>
            <span className="mx-2">|</span>
            <a href="#" className="text-muted text-decoration-none me-2" style={{ fontSize: '0.8rem' }}>Privacy Policy</a>
            <a href="#" className="text-muted text-decoration-none" style={{ fontSize: '0.8rem' }}>Terms of Service</a>
        </div>
      </footer>

    </div>
  );
}