import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const ExpertList = () => {
    const { experts } = useData();
    const { user } = useAuth();
    const [filter, setFilter] = useState({ search: '', complexity: 'all' });
    const navigate = useNavigate();

    const filteredExperts = experts.filter(expert => {
        const query = filter.search.toLowerCase();
        const matchesSearch =
            expert.name.toLowerCase().includes(query) ||
            expert.expertise.toLowerCase().includes(query);
        const matchesComplexity = filter.complexity === 'all' || expert.complexity === filter.complexity;
        return matchesSearch && matchesComplexity;
    });

    return (
        <div className="container" style={{ padding: '2rem 0' }}>
            <h2 style={{ marginBottom: '1.5rem', fontSize: '2rem', color: 'var(--primary-color)' }}>Find an Expert</h2>

            {/* Filters */}
            <div style={{
                backgroundColor: 'white',
                padding: '1.5rem',
                borderRadius: 'var(--radius-md)',
                boxShadow: 'var(--shadow-sm)',
                marginBottom: '2rem',
                display: 'flex',
                gap: '1rem',
                flexWrap: 'wrap'
            }}>
                <div style={{ flex: 1, minWidth: '200px' }}>
                    <input
                        type="text"
                        placeholder="Search by name or expertise (e.g. Math, React)..."
                        value={filter.search}
                        onChange={(e) => setFilter(prev => ({ ...prev, search: e.target.value }))}
                        style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}
                    />
                </div>
                <div style={{ minWidth: '150px' }}>
                    <select
                        value={filter.complexity}
                        onChange={(e) => setFilter(prev => ({ ...prev, complexity: e.target.value }))}
                        style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}
                    >
                        <option value="all">All Levels</option>
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                        <option value="advanced">Advanced</option>
                    </select>
                </div>
            </div>

            {/* Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '2rem' }}>
                {filteredExperts.map(expert => (
                    <div key={expert.id} style={{
                        backgroundColor: 'white',
                        borderRadius: 'var(--radius-lg)',
                        boxShadow: 'var(--shadow-md)',
                        overflow: 'hidden',
                        transition: 'transform 0.2s'
                    }}>
                        <div style={{ padding: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'center', borderBottom: '1px solid var(--border-color)' }}>
                            <img src={expert.image} alt={expert.name} style={{ width: '60px', height: '60px', borderRadius: '50%' }} />
                            <div>
                                <h3 style={{ margin: 0, fontSize: '1.2rem' }}>{expert.name}</h3>
                                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>{expert.expertise}</p>
                            </div>
                        </div>
                        <div style={{ padding: '1.5rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                <span style={{ backgroundColor: '#e2e8f0', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', fontSize: '0.85rem' }}>
                                    {expert.complexity}
                                </span>
                                <span style={{ fontWeight: 600, color: 'var(--primary-color)' }}>
                                    ${expert.hourlyRate}/hr
                                </span>
                            </div>
                            <button
                                onClick={() => navigate(`/book/${expert.id}`)}
                                className="btn btn-primary"
                                style={{ width: '100%' }}
                            >
                                Book Consultation
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {filteredExperts.length === 0 && (
                <p style={{ textAlign: 'center', fontSize: '1.2rem', color: 'var(--text-muted)', marginTop: '2rem' }}>No experts found matching your criteria.</p>
            )}
        </div>
    );
};

export default ExpertList;
