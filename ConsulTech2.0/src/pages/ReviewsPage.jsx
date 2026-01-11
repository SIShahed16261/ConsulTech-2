import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { useAuth } from '../context/AuthContext';

const ReviewsPage = () => {
    const { user } = useAuth();
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReviews = async () => {
            if (!user) return;
            setLoading(true);

            // Fetch reviews where reviewee_id equals current user id
            const { data, error } = await supabase
                .from('reviews')
                .select(`
                    *,
                    reviewer:reviewer_id (name, role)
                `)
                .eq('reviewee_id', user.id)
                .order('created_at', { ascending: false });

            if (error) {
                console.error('Error fetching reviews:', error);
            } else {
                setReviews(data || []);
            }
            setLoading(false);
        };

        fetchReviews();
    }, [user]);

    if (loading) return <div className="container" style={{ padding: '2rem' }}>Loading reviews...</div>;

    return (
        <div className="container" style={{ padding: '2rem 0', maxWidth: '800px' }}>
            <h2 style={{ marginBottom: '1.5rem' }}>My Reviews</h2>

            {reviews.length === 0 ? (
                <div style={{
                    backgroundColor: 'white',
                    padding: '3rem',
                    borderRadius: 'var(--radius-lg)',
                    textAlign: 'center',
                    boxShadow: 'var(--shadow-sm)'
                }}>
                    <p style={{ color: 'var(--text-muted)' }}>No reviews received yet.</p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {reviews.map(review => (
                        <div key={review.id} style={{
                            backgroundColor: 'white',
                            padding: '1.5rem',
                            borderRadius: 'var(--radius-md)',
                            boxShadow: 'var(--shadow-sm)'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                <div style={{ fontWeight: 600 }}>
                                    {review.reviewer?.name || 'Anonymous User'}
                                    <span style={{ fontSize: '0.8rem', fontWeight: 400, color: 'var(--text-muted)', marginLeft: '0.5rem' }}>
                                        ({review.reviewer?.role})
                                    </span>
                                </div>
                                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                                    {new Date(review.created_at).toLocaleDateString()}
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '0.2rem', marginBottom: '0.8rem', color: '#fbbf24' }}>
                                {[...Array(5)].map((_, i) => (
                                    <span key={i}>{i < review.rating ? '★' : '☆'}</span>
                                ))}
                            </div>

                            {review.comment && (
                                <p style={{ color: 'var(--text-color)', margin: 0, lineHeight: '1.5' }}>
                                    "{review.comment}"
                                </p>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ReviewsPage;
