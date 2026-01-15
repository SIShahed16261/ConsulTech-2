import React, { useEffect, useState } from 'react';

const StatCard = ({ icon: Icon, value, label, description, color = 'primary', trend, onClick }) => {
    const [displayValue, setDisplayValue] = useState(0);

    // Animate counter on mount
    useEffect(() => {
        if (typeof value !== 'number') {
            setDisplayValue(value);
            return;
        }

        let start = 0;
        const end = value;
        const duration = 1000; // 1 second
        const increment = end / (duration / 16); // 60fps

        const timer = setInterval(() => {
            start += increment;
            if (start >= end) {
                setDisplayValue(end);
                clearInterval(timer);
            } else {
                setDisplayValue(Math.floor(start));
            }
        }, 16);

        return () => clearInterval(timer);
    }, [value]);

    // Color schemes
    const colorSchemes = {
        primary: {
            bg: 'linear-gradient(135deg, hsl(250, 80%, 60%) 0%, hsl(250, 80%, 70%) 100%)',
            light: 'hsl(250, 80%, 95%)',
            text: 'hsl(250, 80%, 40%)',
        },
        secondary: {
            bg: 'linear-gradient(135deg, hsl(180, 70%, 45%) 0%, hsl(180, 70%, 55%) 100%)',
            light: 'hsl(180, 70%, 95%)',
            text: 'hsl(180, 70%, 30%)',
        },
        accent: {
            bg: 'linear-gradient(135deg, hsl(15, 90%, 60%) 0%, hsl(15, 90%, 70%) 100%)',
            light: 'hsl(15, 90%, 95%)',
            text: 'hsl(15, 90%, 40%)',
        },
        success: {
            bg: 'linear-gradient(135deg, hsl(142, 76%, 36%) 0%, hsl(142, 76%, 46%) 100%)',
            light: 'hsl(142, 76%, 95%)',
            text: 'hsl(142, 76%, 30%)',
        },
        warning: {
            bg: 'linear-gradient(135deg, hsl(45, 93%, 47%) 0%, hsl(45, 93%, 57%) 100%)',
            light: 'hsl(45, 93%, 95%)',
            text: 'hsl(45, 93%, 30%)',
        },
    };

    const scheme = colorSchemes[color] || colorSchemes.primary;

    return (
        <div
            className="stat-card"
            onClick={onClick}
            style={{
                background: 'white',
                padding: '1.5rem',
                borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow-sm)',
                transition: 'all var(--transition-normal)',
                cursor: onClick ? 'pointer' : 'default',
                border: '1px solid var(--border-color)',
            }}
        >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                {/* Icon */}
                {Icon && (
                    <div style={{
                        width: '56px',
                        height: '56px',
                        borderRadius: 'var(--radius-md)',
                        background: scheme.bg,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontSize: '1.5rem',
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                        flexShrink: 0,
                    }}>
                        <Icon />
                    </div>
                )}

                {/* Content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                        fontSize: '0.875rem',
                        color: 'var(--text-muted)',
                        marginBottom: '0.25rem',
                        fontWeight: 500,
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                    }}>
                        {label}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
                        <div style={{
                            fontSize: '2rem',
                            fontWeight: 700,
                            color: scheme.text,
                            lineHeight: 1,
                        }}>
                            {displayValue}
                        </div>

                        {trend && (
                            <span style={{
                                fontSize: '0.875rem',
                                color: trend > 0 ? '#10b981' : '#ef4444',
                                fontWeight: 600,
                            }}>
                                {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
                            </span>
                        )}
                    </div>

                    {description && (
                        <div style={{
                            fontSize: '0.875rem',
                            color: 'var(--text-muted)',
                            marginTop: '0.5rem',
                        }}>
                            {description}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default StatCard;
