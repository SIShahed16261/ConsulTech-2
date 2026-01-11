import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import TaskCalendar from '../components/common/TaskCalendar';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const LearnerDashboard = () => {
    const { bookings, cancelBooking, personalEvents, addPersonalEvent } = useData();
    const { user } = useAuth();
    const [view, setView] = useState('list'); // 'list' or 'calendar'

    if (!user) return <div className="container">Please log in</div>;

    // Filter for current user
    const myBookings = bookings.filter(b =>
        user && b.learner_id === user.id
    );

    return (
        <div className="container" style={{ padding: '2rem 0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h2 style={{ fontSize: '2rem', color: 'var(--primary-color)', margin: 0 }}>My Dashboard</h2>
                    <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>Welcome back, {user.name}!</p>
                </div>

                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <div style={{ display: 'flex', backgroundColor: '#f3f4f6', padding: '0.25rem', borderRadius: 'var(--radius-md)' }}>
                        <button
                            className="btn"
                            style={{
                                backgroundColor: view === 'list' ? 'white' : 'transparent',
                                boxShadow: view === 'list' ? '0 1px 2px rgba(0,0,0,0.1)' : 'none',
                                padding: '0.5rem 1rem',
                                border: 'none',
                                borderRadius: 'var(--radius-sm)',
                                fontWeight: 500
                            }}
                            onClick={() => setView('list')}
                        >
                            List View
                        </button>
                        <button
                            className="btn"
                            style={{
                                backgroundColor: view === 'calendar' ? 'white' : 'transparent',
                                boxShadow: view === 'calendar' ? '0 1px 2px rgba(0,0,0,0.1)' : 'none',
                                padding: '0.5rem 1rem',
                                border: 'none',
                                borderRadius: 'var(--radius-sm)',
                                fontWeight: 500
                            }}
                            onClick={() => setView('calendar')}
                        >
                            Calendar View
                        </button>
                    </div>
                    <Link to="/experts" className="btn btn-primary">Find New Expert</Link>
                </div>
            </div>

            {view === 'calendar' ? (
                <TaskCalendar
                    bookings={myBookings}
                    personalEvents={personalEvents}
                    onAddEvent={addPersonalEvent}
                    role="learner"
                />
            ) : (
                <div style={{ display: 'grid', gap: '2rem' }}>
                    <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)' }}>
                        <h3 style={{ marginBottom: '1.5rem' }}>Upcoming Sessions</h3>

                        {myBookings.length === 0 ? (
                            <p style={{ color: 'var(--text-muted)' }}>You have no upcoming sessions.</p>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                {myBookings.map(booking => (
                                    <div key={booking.id} style={{
                                        padding: '1.5rem',
                                        border: '1px solid var(--border-color)',
                                        borderRadius: 'var(--radius-md)',
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        backgroundColor: 'white'
                                    }}>
                                        <div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                                <h4 style={{ margin: 0 }}>{booking.subject}</h4>
                                            </div>
                                            <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                                                with <strong>{booking.expertName || 'Expert'}</strong> on {booking.date} ({booking.time})
                                            </p>
                                        </div>
                                        <div style={{ display: 'flex', gap: '1rem' }}>
                                            <Link to={`/booking/${booking.id}`} className="btn btn-primary" style={{ textDecoration: 'none' }}>
                                                View Details
                                            </Link>
                                            <button
                                                onClick={() => {
                                                    if (window.confirm('Are you sure you want to delete this booking permanently?')) {
                                                        cancelBooking(booking.id);
                                                    }
                                                }}
                                                className="btn btn-primary"
                                                style={{ color: 'white', background: '#ef4444', border: 'none' }}
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default LearnerDashboard;
