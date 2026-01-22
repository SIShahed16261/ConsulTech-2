import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { supabase } from '../supabase';
import { useAuth } from '../context/AuthContext';
import moment from 'moment';
import Swal from 'sweetalert2';
import { useData } from '../context/DataContext';
import { formatDateForDisplay, parseDateTime } from '../utils/dateUtils';

const BookingDetails = () => {
    const { bookingId } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const { cancelBooking } = useData();
    const [booking, setBooking] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBooking = async () => {
            setLoading(true);
            const { data, error } = await supabase
                .from('bookings')
                .select(`
                    *,
                    expert:expert_id (name, email, expertise),
                    learner:learner_id (name, email)
                `)
                .eq('id', bookingId)
                .single();

            if (error) {
                console.error('Error details:', error);
            } else {
                setBooking(data);
            }
            setLoading(false);
        };
        fetchBooking();
    }, [bookingId]);

    const handleCancel = () => {
        if (window.confirm("Are you sure you want to cancel this session?")) {
            cancelBooking(booking.id);
            navigate('/dashboard');
        }
    };

    if (loading) return <div className="container" style={{ padding: '2rem' }}>Loading details...</div>;
    if (!booking) return <div className="container" style={{ padding: '2rem' }}>Booking not found.</div>;

    const isExpert = user && user.id === booking.expert_id;
    const isLearner = user && user.id === booking.learner_id;

    const getSessionState = () => {
        if (!booking || !booking.booking_date) return null;

        const [startStr, endStr] = booking.time.split(' - ');
        const now = new Date();

        const startTime = parseDateTime(booking.booking_date, startStr);
        const endTime = parseDateTime(booking.booking_date, endStr);

        if (now > endTime) return 'missed';
        if (now >= new Date(startTime.getTime() - 15 * 60000)) return 'active'; // 15 minutes before
        return 'upcoming';
    };

    const sessionState = getSessionState();

    return (
        <div className="container" style={{ padding: '2rem 0', maxWidth: '800px' }}>
            <button onClick={() => navigate(-1)} className="btn btn-outline" style={{ marginBottom: '1rem' }}>&larr; Back</button>

            <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-md)' }}>
                <header style={{ marginBottom: '2rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
                    <h2 style={{ fontSize: '1.8rem', color: 'var(--primary-color)', margin: 0 }}>
                        {booking.subject}
                    </h2>
                    <span style={{
                        marginTop: '0.5rem',
                        display: 'inline-block',
                        padding: '0.25rem 0.75rem',
                        backgroundColor: sessionState === 'missed' ? '#fee2e2' : (sessionState === 'active' ? '#dcfce7' : '#dbeafe'),
                        color: sessionState === 'missed' ? '#b91c1c' : (sessionState === 'active' ? '#15803d' : '#1e40af'),
                        borderRadius: '1rem',
                        fontSize: '0.9rem',
                        fontWeight: 600
                    }}>
                        {sessionState === 'missed' ? 'MISSED' : (sessionState === 'active' ? 'ACTIVE' : (booking.status?.toUpperCase() || 'UPCOMING'))}
                    </span>
                </header>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
                    <div>
                        <h4 style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Time & Date</h4>
                        <p style={{ fontSize: '1.1rem', fontWeight: 500 }}>
                            {formatDateForDisplay(booking.booking_date)} <br />
                            {booking.time}
                        </p>
                    </div>
                    <div>
                        <h4 style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Participants</h4>
                        <p>
                            <strong>Expert:</strong> {booking.expert?.name} <br />
                            <strong>Learner:</strong> {booking.learner?.name}
                        </p>
                    </div>
                </div>

                <div style={{ marginBottom: '2rem' }}>
                    <h4 style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Description</h4>
                    <p>Session regarding "{booking.subject}". Please be on time.</p>
                </div>

                <div style={{ display: 'flex', gap: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                    <button
                        onClick={() => {
                            const state = getSessionState();

                            if (state === 'missed') {
                                Swal.fire({
                                    title: 'Session Ended',
                                    text: 'This session has already ended and cannot be joined.',
                                    icon: 'error',
                                    confirmButtonColor: 'hsl(250, 80%, 60%)'
                                });
                            } else if (state === 'upcoming') {
                                const [startStr] = booking.time.split(' - ');
                                const startTime = parseDateTime(booking.booking_date, startStr);
                                const joinTime = new Date(startTime.getTime() - 15 * 60000);

                                Swal.fire({
                                    title: 'Too Early!',
                                    text: `You can only join the meeting 15 minutes before the scheduled time. Please come back at ${joinTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}.`,
                                    icon: 'info',
                                    confirmButtonColor: 'hsl(250, 80%, 60%)'
                                });
                            } else {
                                navigate(`/meeting/${booking.id}`);
                            }
                        }}
                        className="btn btn-primary"
                        style={{
                            flex: 1,
                            textAlign: 'center',
                            opacity: sessionState === 'missed' ? 0.7 : 1,
                            backgroundColor: sessionState === 'active' ? 'var(--primary-color)' : '#6b7280'
                        }}
                    >
                        {sessionState === 'missed' ? 'Session Ended' : (sessionState === 'active' ? 'Join Meeting Room' : 'Join Room (Coming Soon)')}
                    </button>

                    <button
                        onClick={handleCancel}
                        className="btn btn-outline"
                        style={{ color: '#ef4444', borderColor: '#ef4444' }}
                    >
                        Cancel Booking
                    </button>
                </div>
            </div>
        </div>
    );
};

export default BookingDetails;
