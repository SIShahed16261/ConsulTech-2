import React from 'react';
import { FaUserCircle, FaCheckCircle, FaClock } from 'react-icons/fa';

const ProfileCard = ({ user, stats = [] }) => {
    if (!user) return null;

    // Generate initials from name
    const getInitials = (name) => {
        if (!name) return '?';
        const parts = name.split(' ');
        if (parts.length >= 2) {
            return (parts[0][0] + parts[1][0]).toUpperCase();
        }
        return name.substring(0, 2).toUpperCase();
    };

    // Generate gradient based on user role
    const getGradient = (role) => {
        switch (role) {
            case 'expert':
                return 'linear-gradient(135deg, hsl(250, 80%, 60%) 0%, hsl(180, 70%, 45%) 100%)';
            case 'learner':
                return 'linear-gradient(135deg, hsl(15, 90%, 60%) 0%, hsl(250, 80%, 60%) 100%)';
            case 'admin':
                return 'linear-gradient(135deg, hsl(0, 70%, 50%) 0%, hsl(280, 70%, 50%) 100%)';
            default:
                return 'linear-gradient(135deg, hsl(250, 80%, 60%) 0%, hsl(180, 70%, 45%) 100%)';
        }
    };

    return (
        <div style={{
            background: getGradient(user.role),
            borderRadius: 'var(--radius-lg)',
            padding: '2rem',
            color: 'white',
            boxShadow: 'var(--shadow-premium)',
            position: 'relative',
            overflow: 'hidden',
            transition: 'transform var(--transition-normal), box-shadow var(--transition-normal)',
        }}
            className="profile-card"
        >
            {/* Decorative background elements */}
            <div style={{
                position: 'absolute',
                top: '-50px',
                right: '-50px',
                width: '200px',
                height: '200px',
                background: 'rgba(255, 255, 255, 0.1)',
                borderRadius: '50%',
                filter: 'blur(40px)',
            }} />
            <div style={{
                position: 'absolute',
                bottom: '-30px',
                left: '-30px',
                width: '150px',
                height: '150px',
                background: 'rgba(255, 255, 255, 0.1)',
                borderRadius: '50%',
                filter: 'blur(30px)',
            }} />

            <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                {/* Avatar */}
                <div style={{
                    width: '80px',
                    height: '80px',
                    borderRadius: '50%',
                    background: 'rgba(255, 255, 255, 0.2)',
                    backdropFilter: 'blur(10px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '2rem',
                    fontWeight: 'bold',
                    border: '3px solid rgba(255, 255, 255, 0.3)',
                    boxShadow: '0 8px 16px rgba(0, 0, 0, 0.2)',
                }}>
                    {getInitials(user.name)}
                </div>

                {/* User Info */}
                <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                        <h2 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 700 }}>{user.name}</h2>
                        {user.status === 'active' && (
                            <FaCheckCircle style={{ fontSize: '1.25rem', color: '#4ade80' }} />
                        )}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                        <span style={{
                            padding: '0.25rem 0.75rem',
                            background: 'rgba(255, 255, 255, 0.25)',
                            backdropFilter: 'blur(10px)',
                            borderRadius: 'var(--radius-full)',
                            fontSize: '0.85rem',
                            fontWeight: 600,
                            textTransform: 'capitalize',
                        }}>
                            {user.role}
                        </span>
                        {user.status === 'pending' && (
                            <span style={{
                                padding: '0.25rem 0.75rem',
                                background: 'rgba(251, 191, 36, 0.3)',
                                backdropFilter: 'blur(10px)',
                                borderRadius: 'var(--radius-full)',
                                fontSize: '0.85rem',
                                fontWeight: 600,
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.25rem',
                            }}>
                                <FaClock size={12} /> Pending Approval
                            </span>
                        )}
                    </div>

                    <p style={{ margin: 0, opacity: 0.9, fontSize: '0.95rem' }}>{user.email}</p>
                </div>

                {/* Stats (if provided) */}
                {stats.length > 0 && (
                    <div style={{
                        display: 'flex',
                        gap: '2rem',
                        padding: '1rem 1.5rem',
                        background: 'rgba(255, 255, 255, 0.15)',
                        backdropFilter: 'blur(10px)',
                        borderRadius: 'var(--radius-md)',
                    }}>
                        {stats.map((stat, index) => (
                            <div key={index} style={{ textAlign: 'center' }}>
                                <div style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.25rem' }}>
                                    {stat.value}
                                </div>
                                <div style={{ fontSize: '0.85rem', opacity: 0.9 }}>
                                    {stat.label}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProfileCard;
