import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import AvailabilityForm from '../components/expert/AvailabilityForm';
import TaskCalendar from '../components/common/TaskCalendar';
import ProfileCard from '../components/common/ProfileCard';
import StatCard from '../components/common/StatCard';
import ActivityTimeline from '../components/common/ActivityTimeline';
import { FaCalendarCheck, FaUsers, FaStar, FaChalkboardTeacher } from 'react-icons/fa';

const ExpertDashboard = () => {
    const { user } = useAuth();
    const { bookings, cancelBooking, personalEvents, addPersonalEvent, deletePersonalEvent, updatePersonalEvent } = useData();
    const [view, setView] = useState('list'); // 'list' or 'calendar'

    const myBookings = bookings.filter(b => b.expert_id === user?.id);

    // Calculate stats
    const activeBookings = myBookings.filter(b => b.status !== 'completed');
    const totalEvents = activeBookings.length + personalEvents.length;
    const upcomingCount = myBookings.filter(b => b.status === 'upcoming').length;
    const uniqueStudents = new Set(myBookings.map(b => b.learner_id)).size;

    // Generate activity timeline data (combine bookings and personal events)
    const bookingActivities = myBookings
        .filter(b => b.status !== 'completed')
        .slice(0, 3)
        .map(booking => ({
            type: 'booking',
            title: `Session with ${booking.learnerName || 'Student'}`,
            description: `${booking.subject} - ${booking.date} at ${booking.time}`,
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
                        { value: upcomingCount, label: 'Upcoming Sessions' },
                        { value: uniqueStudents, label: 'Students' },
                    ]}
                />
            </div>

            {/* Header with View Toggle */}
            <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h2 style={{ fontSize: '1.75rem', color: 'var(--text-main)', margin: 0 }}>Expert Dashboard</h2>
                    <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>Manage your sessions and availability</p>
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
                    bookings={activeBookings}
                    personalEvents={personalEvents}
                    onAddEvent={addPersonalEvent}
                    onDeleteEvent={deletePersonalEvent}
                    onUpdateEvent={updatePersonalEvent}
                    role="expert"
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
                                icon={FaUsers}
                                value={uniqueStudents}
                                label="Students"
                                description="Unique learners"
                                color="secondary"
                            />
                            <StatCard
                                icon={FaChalkboardTeacher}
                                value={myBookings.length}
                                label="Total"
                                description="All sessions"
                                color="accent"
                            />
                        </div>

                        {/* Availability Form */}
                        <AvailabilityForm />

                        {/* Appointments List */}
                        <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)' }}>
                            <h3>Upcoming Appointments</h3>
                            {myBookings.filter(b => b.status !== 'completed').length === 0 ? (
                                <p style={{ color: 'var(--text-muted)', marginTop: '1rem' }}>No upcoming appointments scheduled.</p>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
                                    {myBookings.filter(b => b.status !== 'completed').map(booking => (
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
export default ExpertDashboard;
