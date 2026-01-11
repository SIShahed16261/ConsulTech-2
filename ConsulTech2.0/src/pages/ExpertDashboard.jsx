import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import AvailabilityForm from '../components/expert/AvailabilityForm';
import TaskCalendar from '../components/common/TaskCalendar';

const ExpertDashboard = () => {
    const { user } = useAuth();
    const { bookings, personalEvents, addPersonalEvent } = useData();
    const [view, setView] = useState('list'); // 'list' or 'calendar'

    const myBookings = bookings.filter(b => b.expert_id === user?.id);

    // Calculate stats
    const upcomingCount = myBookings.filter(b => b.status === 'upcoming').length;
    const uniqueStudents = new Set(myBookings.map(b => b.learner_id)).size;

    return (
        <div className="container" style={{ padding: '2rem 0' }}>
            <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h2 style={{ fontSize: '2rem', color: 'var(--primary-color)' }}>Expert Dashboard</h2>
                    <p style={{ color: 'var(--text-muted)' }}>Welcome, {user?.name}</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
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
                            List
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
                            Calendar
                        </button>
                    </div>
                    <span style={{
                        padding: '0.5rem 1rem',
                        backgroundColor: user?.status === 'active' ? '#dcfce7' : '#fef9c3',
                        color: user?.status === 'active' ? '#166534' : '#854d0e',
                        borderRadius: 'var(--radius-full)',
                        fontWeight: 600,
                        fontSize: '0.9rem'
                    }}>
                        Status: {user?.status === 'active' ? 'Active' : 'Pending Approval'}
                    </span>
                </div>
            </header>

            {user?.status === 'pending' ? (
                <div style={{
                    backgroundColor: '#fffbeb',
                    border: '1px solid #fde68a',
                    padding: '1.5rem',
                    borderRadius: 'var(--radius-md)',
                    color: '#92400e'
                }}>
                    <h3 style={{ marginBottom: '0.5rem' }}>Application Under Review</h3>
                    <p>Your application to become an expert is valid and under review. You will be notified once an admin approves your profile.</p>
                </div>
            ) : view === 'calendar' ? (
                <TaskCalendar
                    bookings={myBookings}
                    personalEvents={personalEvents}
                    onAddEvent={addPersonalEvent}
                    role="expert"
                />
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>

                    {/* Sidebar / Stats */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)' }}>
                            <h4 style={{ marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Upcoming Sessions</h4>
                            <div style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--primary-color)' }}>{upcomingCount}</div>
                        </div>
                        <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)' }}>
                            <h4 style={{ marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Total Students</h4>
                            <div style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--secondary-color)' }}>{uniqueStudents}</div>
                        </div>
                    </div>

                    {/* Main Content */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                        <AvailabilityForm />

                        {/* Appointments List */}
                        <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)' }}>
                            <h3>Upcoming Appointments</h3>
                            {myBookings.length === 0 ? (
                                <p style={{ color: 'var(--text-muted)', marginTop: '1rem' }}>No upcoming appointments scheduled.</p>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
                                    {myBookings.map(booking => (
                                        <div key={booking.id} style={{
                                            padding: '1rem',
                                            border: '1px solid var(--border-color)',
                                            borderRadius: 'var(--radius-md)',
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center'
                                        }}>
                                            <div>
                                                <h4 style={{ marginBottom: '0.25rem' }}>{booking.subject}</h4>
                                                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                                                    Student: <strong>{booking.learnerName || 'Unknown Learner'}</strong> <br />
                                                    {booking.date} at {booking.time}
                                                </p>
                                            </div>
                                            <div>
                                                <a href={`/meeting/${booking.id}`} className="btn btn-primary" style={{ fontSize: '0.85rem', padding: '0.4rem 0.8rem' }}>
                                                    Join
                                                </a>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
export default ExpertDashboard;
