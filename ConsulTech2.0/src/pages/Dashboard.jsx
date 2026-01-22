import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import TaskCalendar from '../components/common/TaskCalendar';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import moment from 'moment';
import { parseDateTime, formatDateForDisplay } from '../utils/dateUtils';
import ProfileCard from '../components/common/ProfileCard';
import StatCard from '../components/common/StatCard';
import ActivityTimeline from '../components/common/ActivityTimeline';
import { FaCalendarCheck, FaCheckCircle, FaClock, FaGraduationCap } from 'react-icons/fa';


const LearnerDashboard = () => {
    const { bookings, cancelBooking, personalEvents, addPersonalEvent, deletePersonalEvent, updatePersonalEvent } = useData();
    const { user } = useAuth();
    const [view, setView] = useState('list'); // 'list' or 'calendar'

    if (!user) return <div className="container">Please log in</div>;

    // Filter for current user
    const myBookings = bookings.filter(b =>
        user && b.learner_id === user.id
    );

    // Calculate statistics
    const activeBookings = myBookings.filter(b => b.status !== 'completed');
    const totalEvents = activeBookings.length + personalEvents.length;
    const upcomingCount = myBookings.filter(b => b.status === 'upcoming' || !b.status).length;
    const completedCount = myBookings.filter(b => b.status === 'completed').length;
    const totalHours = myBookings.length * 1; // Assuming 1 hour per session

    // Generate activity timeline data (combine bookings and personal events)
    const bookingActivities = myBookings
        .filter(b => b.status !== 'completed')
        .slice(0, 3)
        .map(booking => ({
            type: 'booking',
            title: `Session with ${booking.expertName || 'Expert'}`,
            description: `${booking.subject} - ${booking.booking_date ? formatDateForDisplay(booking.booking_date) : 'TBD'} at ${booking.time}`,
            date: booking.created_at || new Date().toISOString(),
        }));

    const personalActivities = personalEvents.slice(0, 3).map(event => ({
        type: 'personal',
        title: event.title,
        description: `Personal event: ${new Date(event.start_time).toLocaleDateString()} at ${new Date(event.start_time).toLocaleTimeString()}`,
        date: event.created_at || event.start_time,
    }));

    // Combine and sort by date (most recent first)
    const activities = [...bookingActivities, ...personalActivities]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);


    return (
        <div className="container" style={{ padding: '2rem 0' }}>
            {/* Profile Card */}
            <div style={{ marginBottom: '2rem', animation: 'fadeSlideIn 0.5s ease' }}>
                <ProfileCard
                    user={user}
                    stats={[
                        { value: myBookings.length, label: 'Total Sessions' },
                        { value: upcomingCount, label: 'Upcoming' },
                    ]}
                />
            </div>

            {/* Header with View Toggle */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h2 style={{ fontSize: '1.75rem', color: 'var(--text-main)', margin: 0 }}>My Learning Dashboard</h2>
                    <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>Track your sessions and progress</p>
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
                    bookings={activeBookings}
                    personalEvents={personalEvents}
                    onAddEvent={addPersonalEvent}
                    onDeleteEvent={deletePersonalEvent}
                    onUpdateEvent={updatePersonalEvent}
                    role="learner"
                />
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
                    {/* Main Content */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                        {/* Statistics Cards */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
                            <StatCard
                                icon={FaCalendarCheck}
                                value={totalEvents}
                                label="My Events"
                                description="Total events"
                                color="primary"
                                onClick={() => setView('calendar')}
                            />
                            <StatCard
                                icon={FaCheckCircle}
                                value={completedCount}
                                label="Completed"
                                description="Sessions finished"
                                color="success"
                            />
                            <StatCard
                                icon={FaClock}
                                value={totalHours}
                                label="Hours"
                                description="Total learning time"
                                color="accent"
                            />
                        </div>

                        {/* Upcoming Sessions */}
                        <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)' }}>
                            <h3 style={{ marginBottom: '1.5rem' }}>Upcoming Sessions</h3>

                            {myBookings.filter(b => b.status !== 'completed').length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '3rem 0' }}>
                                    <FaGraduationCap style={{ fontSize: '4rem', color: 'var(--border-color)', marginBottom: '1rem' }} />
                                    <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>You have no upcoming sessions.</p>
                                    <Link to="/experts" className="btn btn-primary" style={{ marginTop: '1rem' }}>
                                        Find an Expert
                                    </Link>
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                    {myBookings.filter(b => b.status !== 'completed').map(booking => (
                                        <div key={booking.id} style={{
                                            padding: '1.5rem',
                                            border: '1px solid var(--border-color)',
                                            borderRadius: 'var(--radius-md)',
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            backgroundColor: 'white',
                                            transition: 'all var(--transition-fast)',
                                        }}
                                            className="booking-card"
                                        >
                                            <div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                                    <h4 style={{ margin: 0 }}>{booking.subject}</h4>
                                                    {(() => {
                                                        if (booking.booking_date) {
                                                            const [endStr] = booking.time.split(' - ').slice(1);
                                                            const endTime = parseDateTime(booking.booking_date, endStr);
                                                            if (moment().isAfter(endTime)) return <span style={{ color: '#ef4444', fontSize: '0.75rem', fontWeight: 600 }}>(Missed)</span>;
                                                        }
                                                        return null;
                                                    })()}
                                                </div>
                                                <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                                                    with <strong>{booking.expertName || 'Expert'}</strong> on {booking.booking_date ? formatDateForDisplay(booking.booking_date) : 'TBD'} ({booking.time})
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

                    {/* Sidebar */}
                    <div>
                        <ActivityTimeline
                            activities={activities}
                            bookings={myBookings}
                            personalEvents={personalEvents}
                            onCancelBooking={cancelBooking}
                            onDeleteEvent={deletePersonalEvent}
                            onUpdateEvent={updatePersonalEvent}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

export default LearnerDashboard;
