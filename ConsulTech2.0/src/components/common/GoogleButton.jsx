import React from 'react';

const GoogleButton = ({ onClick, text = "Sign in with Google", style = {} }) => {
    return (
        <button
            type="button"
            onClick={onClick}
            style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'white',
                color: '#333',
                border: '1px solid #ddd',
                borderRadius: '4px',
                padding: '0.6rem 1rem',
                fontSize: '0.95rem',
                fontWeight: 500,
                cursor: 'pointer',
                boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                transition: 'background-color 0.2s, box-shadow 0.2s',
                width: '100%',
                ...style
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'white'}
        >
            <img
                src="https://www.svgrepo.com/show/475656/google-color.svg"
                alt="Google"
                style={{ width: '20px', height: '20px', marginRight: '10px' }}
            />
            {text}
        </button>
    );
};

export default GoogleButton;
