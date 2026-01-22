import React from 'react';
import { FaCalendarCheck, FaVideo, FaStar, FaUserPlus, FaClock } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import moment from 'moment';
import { parseDateTime, formatDateForDisplay } from '../../utils/dateUtils';

const ActivityTimeline = ({
    activities = [],
    maxItems = 5,
    onCancelBooking,
    onDeleteEvent,
    onUpdateEvent,
    bookings = [],
    personalEvents = []
}) => {
    const navigate = useNavigate();

    // Get icon based on activity type
    const getIcon = (type) => {
        switch (type) {
            case 'booking':
                return FaCalendarCheck;
            case 'session':
                return FaVideo;
            case 'review':
                return FaStar;
            case 'signup':
                return FaUserPlus;
            case 'personal':
                return FaClock;
            default:
                return FaClock;
        }
    };

    // Get color based on activity type
    const getColor = (type) => {
        switch (type) {
            case 'booking':
                return 'hsl(250, 80%, 60%)';
            case 'session':
                return 'hsl(180, 70%, 45%)';
            case 'review':
                return 'hsl(45, 93%, 47%)';
            case 'signup':
                return 'hsl(142, 76%, 36%)';
            case 'personal':
                return 'hsl(142, 76%, 36%)'; // Green for personal events
            default:
                return 'hsl(220, 20%, 50%)';
        }
    };

    // Format relative time
    const getRelativeTime = (date) => {
        if (!date) return 'Recently';
        const now = new Date();
        const activityDate = new Date(date);
        const diffMs = now - activityDate;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        return activityDate.toLocaleDateString();
    };

    // Handle click on activity item
    const handleActivityClick = async (activity) => {
        if (activity.type === 'booking') {
            // Find the full booking object
            const booking = bookings.find(b =>
                b.subject === activity.title.replace('Session with ', '') ||
                activity.description.includes(b.subject)
            );

            if (!booking) return;

            const result = await Swal.fire({
                title: activity.title,
                html: `
                    <div style="text-align: left; margin: 1rem 0;">
                        <p style="margin: 0.5rem 0;"><strong>Subject:</strong> ${booking.subject}</p>
                        <p style="margin: 0.5rem 0;"><strong>Date:</strong> ${booking.booking_date ? formatDateForDisplay(booking.booking_date) : 'TBD'}</p>
                        <p style="margin: 0.5rem 0;"><strong>Time:</strong> ${booking.time}</p>
                        <p style="margin: 0.5rem 0;"><strong>Status:</strong> ${booking.status || 'upcoming'}</p>
                    </div>
                `,
                icon: 'info',
                showCancelButton: true,
                showDenyButton: true,
                confirmButtonText: 'View Details',
                denyButtonText: 'Cancel Booking',
                cancelButtonText: 'Close',
                confirmButtonColor: 'hsl(250, 80%, 60%)',
                denyButtonColor: '#ef4444',
                cancelButtonColor: '#6b7280',
            });

            if (result.isConfirmed) {
                // Navigate to booking details
                navigate(`/booking/${booking.id}`);
            } else if (result.isDenied) {
                // Cancel booking
                const confirmCancel = await Swal.fire({
                    title: 'Cancel Booking?',
                    text: "Are you sure you want to cancel this booking?",
                    icon: 'warning',
                    showCancelButton: true,
                    confirmButtonColor: '#ef4444',
                    cancelButtonColor: '#6b7280',
                    confirmButtonText: 'Yes, cancel it!'
                });

                if (confirmCancel.isConfirmed && onCancelBooking) {
                    await onCancelBooking(booking.id);
                }
            }
        } else if (activity.type === 'personal') {
            // Find the full personal event object
            const event = personalEvents.find(e => e.title === activity.title);

            if (!event) return;

            // Show same popup as calendar view
            const result = await Swal.fire({
                title: event.title,
                html: `
                    <div style="text-align: left; margin: 1rem 0;">
                        <p style="margin: 0.5rem 0;"><strong>Start:</strong> ${new Date(event.start_time).toLocaleString()}</p>
                        <p style="margin: 0.5rem 0;"><strong>End:</strong> ${new Date(event.end_time).toLocaleString()}</p>
                        <p style="margin: 0.5rem 0;"><strong>Description:</strong> ${event.description || 'No description'}</p>
                    </div>
                `,
                icon: 'info',
                showCancelButton: true,
                showDenyButton: onDeleteEvent ? true : false,
                confirmButtonText: onUpdateEvent ? 'Edit' : 'OK',
                denyButtonText: 'Delete',
                cancelButtonText: 'Close',
                confirmButtonColor: 'hsl(250, 80%, 60%)',
                denyButtonColor: '#ef4444',
                cancelButtonColor: '#6b7280',
            });

            if (result.isConfirmed && onUpdateEvent) {
                // Edit event
                const { value: formValues } = await Swal.fire({
                    title: 'Update Event',
                    html: `
                        <input id="swal-title" class="swal2-input" placeholder="Event Title" value="${event.title}">
                        <input id="swal-start" class="swal2-input" type="datetime-local" value="${new Date(event.start_time).toISOString().slice(0, 16)}">
                        <input id="swal-end" class="swal2-input" type="datetime-local" value="${new Date(event.end_time).toISOString().slice(0, 16)}">
                        <textarea id="swal-desc" class="swal2-textarea" placeholder="Description">${event.description || ''}</textarea>
                    `,
                    focusConfirm: false,
                    showCancelButton: true,
                    confirmButtonColor: 'hsl(250, 80%, 60%)',
                    preConfirm: () => {
                        return {
                            title: document.getElementById('swal-title').value,
                            start: document.getElementById('swal-start').value,
                            end: document.getElementById('swal-end').value,
                            description: document.getElementById('swal-desc').value
                        };
                    }
                });

                if (formValues && formValues.title) {
                    try {
                        await onUpdateEvent(event.id, {
                            title: formValues.title,
                            start: new Date(formValues.start).toISOString(),
                            end: new Date(formValues.end).toISOString(),
                            description: formValues.description
                        });
                        Swal.fire({
                            title: 'Updated!',
                            text: 'Your event has been updated.',
                            icon: 'success',
                            confirmButtonColor: 'hsl(250, 80%, 60%)',
                        });
                    } catch (err) {
                        Swal.fire({
                            title: 'Error',
                            text: err.message,
                            icon: 'error',
                            confirmButtonColor: 'hsl(250, 80%, 60%)',
                        });
                    }
                }
            } else if (result.isDenied && onDeleteEvent) {
                // Delete event
                const confirmDelete = await Swal.fire({
                    title: 'Are you sure?',
                    text: "You won't be able to revert this!",
                    icon: 'warning',
                    showCancelButton: true,
                    confirmButtonColor: '#ef4444',
                    cancelButtonColor: '#6b7280',
                    confirmButtonText: 'Yes, delete it!'
                });

                if (confirmDelete.isConfirmed) {
                    try {
                        await onDeleteEvent(event.id);
                        Swal.fire({
                            title: 'Deleted!',
                            text: 'Your event has been deleted.',
                            icon: 'success',
                            confirmButtonColor: 'hsl(250, 80%, 60%)',
                        });
                    } catch (err) {
                        Swal.fire({
                            title: 'Error',
                            text: err.message,
                            icon: 'error',
                            confirmButtonColor: 'hsl(250, 80%, 60%)',
                        });
                    }
                }
            }
        }
    };

    const displayActivities = activities.slice(0, maxItems);

    if (displayActivities.length === 0) {
        return (
            <div style={{
                background: 'white',
                padding: '1.5rem',
                borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow-sm)',
                border: '1px solid var(--border-color)',
            }}>
                <h3 style={{ marginBottom: '1rem', fontSize: '1.25rem' }}>Recent Activity</h3>
                <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem 0' }}>
                    No recent activity to display
                </p>
            </div>
        );
    }

    return (
        <div style={{
            background: 'white',
            padding: '1.5rem',
            borderRadius: 'var(--radius-lg)',
            boxShadow: 'var(--shadow-sm)',
            border: '1px solid var(--border-color)',
        }}>
            <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Recent Activity</h3>

            <div style={{ position: 'relative' }}>
                {/* Timeline line */}
                <div style={{
                    position: 'absolute',
                    left: '19px',
                    top: '8px',
                    bottom: '8px',
                    width: '2px',
                    background: 'linear-gradient(to bottom, var(--border-color) 0%, transparent 100%)',
                }} />

                {/* Activity items */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {displayActivities.map((activity, index) => {
                        const Icon = getIcon(activity.type);
                        const color = getColor(activity.type);

                        return (
                            <div
                                key={index}
                                onClick={() => handleActivityClick(activity)}
                                style={{
                                    display: 'flex',
                                    gap: '1rem',
                                    position: 'relative',
                                    animation: `fadeSlideIn 0.3s ease ${index * 0.1}s both`,
                                    cursor: 'pointer',
                                    padding: '0.5rem',
                                    borderRadius: 'var(--radius-md)',
                                    transition: 'background-color 0.2s ease',
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'}
                                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                            >
                                {/* Icon */}
                                <div style={{
                                    width: '40px',
                                    height: '40px',
                                    borderRadius: '50%',
                                    background: color,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: 'white',
                                    fontSize: '1rem',
                                    flexShrink: 0,
                                    boxShadow: `0 4px 12px ${color}40`,
                                    zIndex: 1,
                                }}>
                                    <Icon />
                                </div>

                                {/* Content */}
                                <div style={{
                                    flex: 1,
                                    paddingTop: '0.25rem',
                                }}>
                                    <div style={{
                                        fontWeight: 600,
                                        color: activity.type === 'personal' ? 'hsl(142, 76%, 36%)' : 'var(--text-main)',
                                        marginBottom: '0.25rem',
                                    }}>
                                        {activity.title}
                                        {(() => {
                                            if (activity.type === 'booking') {
                                                const booking = bookings.find(b =>
                                                    b.subject === activity.title.replace('Session with ', '') ||
                                                    activity.description.includes(b.subject)
                                                );
                                                if (booking && booking.booking_date) {
                                                    const now = new Date();
                                                    const [endStr] = booking.time.split(' - ').slice(1);
                                                    const endDate = parseDateTime(booking.booking_date, endStr);
                                                    if (now > endDate) return <span style={{ color: '#ef4444', fontSize: '0.75rem', marginLeft: '0.5rem' }}>(Missed)</span>;
                                                }
                                            }
                                            return null;
                                        })()}
                                    </div>
                                    {activity.description && (
                                        <div style={{
                                            fontSize: '0.875rem',
                                            color: 'var(--text-muted)',
                                            marginBottom: '0.25rem',
                                        }}>
                                            {activity.description}
                                        </div>
                                    )}
                                    <div style={{
                                        fontSize: '0.75rem',
                                        color: 'var(--text-muted)',
                                    }}>
                                        {getRelativeTime(activity.date)}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default ActivityTimeline;
