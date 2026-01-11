import React from 'react';

const LoadingSpinner = ({ fullScreen = false }) => {
    const spinnerStyle = {
        border: '4px solid rgba(0, 0, 0, 0.1)',
        width: '36px',
        height: '36px',
        borderRadius: '50%',
        borderLeftColor: 'var(--primary-color)',
        animation: 'spin 1s ease infinite'
    };

    const containerStyle = fullScreen ? {
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        backgroundColor: 'rgba(255, 255, 255, 0.8)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 9999
    } : {
        display: 'flex',
        justifyContent: 'center',
        padding: '1rem'
    };

    return (
        <div style={containerStyle}>
            <div className="spinner" style={spinnerStyle}></div>
            <style>{`
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
};

export default LoadingSpinner;
