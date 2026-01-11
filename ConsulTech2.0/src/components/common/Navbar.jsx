import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FaUserCircle, FaBars, FaTimes } from 'react-icons/fa';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    return (
        <nav className="navbar" style={{
            backgroundColor: 'var(--surface-color)',
            boxShadow: 'var(--shadow-sm)',
            padding: '1rem var(--spacing-md)',
            position: 'sticky',
            top: 0,
            zIndex: 100
        }}>
            <div className="container" style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <Link to="/" style={{
                    fontSize: '1.5rem',
                    fontWeight: 'bold',
                    color: 'var(--primary-color)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                }}>
                    Consul<span style={{ color: 'var(--secondary-color)' }}>Tech</span>
                </Link>

                {/* Mobile Toggle */}
                <div style={{ display: 'none' }} className="mobile-toggle">
                    <button onClick={() => setIsOpen(!isOpen)}>
                        {isOpen ? <FaTimes /> : <FaBars />}
                    </button>
                </div>

                {/* Links */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                    {!user && <Link to="/" style={{ fontWeight: 500 }}>Home</Link>}

                    {user && (
                        <>
                            {/* Role Checks (Handle strict 'role' or Supabase 'user_metadata.role') */}
                            {(user.role === 'learner' || user.user_metadata?.role === 'learner') && (
                                <>
                                    <Link to="/experts" style={{ fontWeight: 500 }}>Find Experts</Link>
                                    <Link to="/dashboard" style={{ fontWeight: 500 }}>My Bookings</Link>
                                    <Link to="/reviews" style={{ fontWeight: 500 }}>My Reviews</Link>
                                </>
                            )}
                            {(user.role === 'expert' || user.user_metadata?.role === 'expert') && (
                                <Link to="/expert/dashboard" style={{ fontWeight: 500 }}>Dashboard</Link>
                            )}
                            {(user.role === 'expert' || user.user_metadata?.role === 'expert') && (
                                <Link to="/reviews" style={{ fontWeight: 500 }}>My Reviews</Link>
                            )}
                            {(user.role === 'admin' || user.user_metadata?.role === 'admin') && (
                                <Link to="/admin" style={{ fontWeight: 500 }}>Admin Panel</Link>
                            )}
                        </>
                    )}

                    {!user ? (
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <Link to="/login" className="btn btn-outline" style={{ padding: '0.5rem 1rem' }}>Login</Link>
                            <Link to="/signup" className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>Sign Up</Link>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <FaUserCircle size={20} />
                                <span style={{ fontWeight: 600 }}>{user.name}</span>
                                <span style={{
                                    fontSize: '0.75rem',
                                    backgroundColor: 'var(--bg-color)',
                                    padding: '0.1rem 0.5rem',
                                    borderRadius: '1rem',
                                    color: 'var(--text-muted)'
                                }}>{user.role}</span>
                            </span>
                            <button onClick={handleLogout} style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Logout</button>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
