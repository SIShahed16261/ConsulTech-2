import React, { useMemo } from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { FaCalendarAlt, FaPlus } from 'react-icons/fa';
import { parseDateTime } from '../../utils/dateUtils';

const localizer = momentLocalizer(moment);

const TaskCalendar = ({ bookings = [], personalEvents = [], role, onAddEvent, onDeleteEvent, onUpdateEvent }) => {
    const navigate = useNavigate();

    // Transform bookings to events
    const events = useMemo(() => {
        const bookingEvents = bookings.map(booking => {
            try {
                if (!booking.booking_date || !booking.time) return null;

                const [startStr, endStr] = booking.time.split(' - ');
                const startDate = parseDateTime(booking.booking_date, startStr);
                const endDate = parseDateTime(booking.booking_date, endStr);

                const title = role === 'expert'
                    ? `Session with ${booking.learnerName || 'Learner'}`
                    : `Session with ${booking.expertName || 'Expert'}`;

                return {
                    id: booking.id,
                    title,
                    start: startDate,
                    end: endDate,
                    resource: booking,
                    type: 'booking'
                };
            } catch (e) {
                console.error('Error parsing booking:', e, booking);
                return null;
            }
        }).filter(Boolean);

        const personal = personalEvents.map(event => ({
            id: event.id,
            title: event.title,
            start: new Date(event.start_time),
            end: new Date(event.end_time),
            resource: event,
            type: 'personal'
        }));

        return [...bookingEvents, ...personal];
    }, [bookings, personalEvents, role]);

    const handleSelectEvent = async (event) => {
        if (event.type === 'booking') {
            navigate(`/booking/${event.id}`);
        } else {
            // Personal event - show options to delete or update
            const result = await Swal.fire({
                title: event.title,
                html: `
                    <div style="text-align: left; margin: 1rem 0;">
                        <p style="margin: 0.5rem 0;"><strong>Start:</strong> ${new Date(event.resource.start_time).toLocaleString()}</p>
                        <p style="margin: 0.5rem 0;"><strong>End:</strong> ${new Date(event.resource.end_time).toLocaleString()}</p>
                        <p style="margin: 0.5rem 0;"><strong>Description:</strong> ${event.resource.description || 'No description'}</p>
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
                        <input id="swal-start" class="swal2-input" type="datetime-local" value="${new Date(event.resource.start_time).toISOString().slice(0, 16)}">
                        <input id="swal-end" class="swal2-input" type="datetime-local" value="${new Date(event.resource.end_time).toISOString().slice(0, 16)}">
                        <textarea id="swal-desc" class="swal2-textarea" placeholder="Description">${event.resource.description || ''}</textarea>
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
                    // Check for conflicts with other events (excluding current event)
                    const updateStart = new Date(formValues.start);
                    const updateEnd = new Date(formValues.end);

                    const hasConflict = events.some(e => {
                        if (e.id === event.id) return false; // Skip current event

                        const eventStart = new Date(e.start);
                        const eventEnd = new Date(e.end);

                        return (
                            (updateStart >= eventStart && updateStart < eventEnd) ||
                            (updateEnd > eventStart && updateEnd <= eventEnd) ||
                            (updateStart <= eventStart && updateEnd >= eventEnd)
                        );
                    });

                    if (hasConflict) {
                        Swal.fire({
                            title: 'Time Conflict',
                            text: 'The selected time range conflicts with another event. Please choose different times.',
                            icon: 'error',
                            confirmButtonColor: 'hsl(250, 80%, 60%)',
                        });
                        return;
                    }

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

    const handleSelectSlot = async ({ start, end }) => {
        if (!onAddEvent) return;

        // Check for conflicts with existing events
        const hasConflict = events.some(event => {
            const eventStart = new Date(event.start);
            const eventEnd = new Date(event.end);
            const newStart = new Date(start);
            const newEnd = new Date(end);

            // Check if there's any overlap
            return (
                (newStart >= eventStart && newStart < eventEnd) ||
                (newEnd > eventStart && newEnd <= eventEnd) ||
                (newStart <= eventStart && newEnd >= eventEnd)
            );
        });

        if (hasConflict) {
            Swal.fire({
                title: 'Time Slot Occupied',
                text: 'This time slot already has an event. Please choose a different time or edit the existing event.',
                icon: 'warning',
                confirmButtonColor: 'hsl(250, 80%, 60%)',
            });
            return;
        }

        const { value: formValues } = await Swal.fire({
            title: 'Add Personal Event',
            html: `
                <input id="swal-title" class="swal2-input" placeholder="Event Title">
                <input id="swal-start" class="swal2-input" type="datetime-local" value="${new Date(start).toISOString().slice(0, 16)}">
                <input id="swal-end" class="swal2-input" type="datetime-local" value="${new Date(end).toISOString().slice(0, 16)}">
                <textarea id="swal-desc" class="swal2-textarea" placeholder="Description (optional)"></textarea>
            `,
            focusConfirm: false,
            showCancelButton: true,
            confirmButtonColor: 'hsl(250, 80%, 60%)',
            cancelButtonColor: '#6b7280',
            preConfirm: () => {
                const title = document.getElementById('swal-title').value;
                if (!title) {
                    Swal.showValidationMessage('Please enter a title');
                }
                return {
                    title: title,
                    start: document.getElementById('swal-start').value,
                    end: document.getElementById('swal-end').value,
                    description: document.getElementById('swal-desc').value
                };
            }
        });

        if (formValues) {
            // Double-check for conflicts with the user-selected times
            const finalStart = new Date(formValues.start);
            const finalEnd = new Date(formValues.end);

            const finalConflict = events.some(event => {
                const eventStart = new Date(event.start);
                const eventEnd = new Date(event.end);

                return (
                    (finalStart >= eventStart && finalStart < eventEnd) ||
                    (finalEnd > eventStart && finalEnd <= eventEnd) ||
                    (finalStart <= eventStart && finalEnd >= eventEnd)
                );
            });

            if (finalConflict) {
                Swal.fire({
                    title: 'Time Conflict',
                    text: 'The selected time range conflicts with an existing event. Please choose different times.',
                    icon: 'error',
                    confirmButtonColor: 'hsl(250, 80%, 60%)',
                });
                return;
            }

            try {
                await onAddEvent({
                    title: formValues.title,
                    start: new Date(formValues.start).toISOString(),
                    end: new Date(formValues.end).toISOString(),
                    description: formValues.description || 'Added via calendar'
                });
                Swal.fire({
                    title: 'Saved!',
                    text: 'Your event has been added.',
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
    };

    const eventStyleGetter = (event) => {
        let style = {
            borderRadius: '6px',
            border: 'none',
            display: 'block',
            fontWeight: '600',
            fontSize: '0.875rem',
        };

        if (event.type === 'personal') {
            style.backgroundColor = 'hsl(142, 76%, 36%)';
            style.background = 'linear-gradient(135deg, hsl(142, 76%, 36%) 0%, hsl(142, 76%, 46%) 100%)';
        } else {
            const now = moment();
            if (now.isAfter(moment(event.end))) {
                style.backgroundColor = '#ef4444';
                style.background = 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)';
            } else {
                style.backgroundColor = 'hsl(250, 80%, 60%)';
                style.background = 'linear-gradient(135deg, hsl(250, 80%, 60%) 0%, hsl(180, 70%, 45%) 100%)';
            }
        }

        return { style };
    };

    return (
        <div style={{
            backgroundColor: 'white',
            borderRadius: 'var(--radius-lg)',
            boxShadow: 'var(--shadow-md)',
            overflow: 'hidden',
            border: '1px solid var(--border-color)',
        }}>
            {/* Calendar Header */}
            <div style={{
                background: 'linear-gradient(135deg, hsl(250, 80%, 60%) 0%, hsl(180, 70%, 45%) 100%)',
                padding: '1.5rem',
                color: 'white',
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                    <FaCalendarAlt style={{ fontSize: '1.5rem' }} />
                    <h3 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700 }}>My Calendar</h3>
                </div>
                <p style={{ margin: 0, opacity: 0.9, fontSize: '0.95rem' }}>
                    View and manage your sessions • Click on time slots to add personal events
                </p>
            </div>

            {/* Legend */}
            <div style={{
                padding: '1rem 1.5rem',
                backgroundColor: 'hsl(220, 20%, 98%)',
                borderBottom: '1px solid var(--border-color)',
                display: 'flex',
                gap: '2rem',
                alignItems: 'center',
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{
                        width: '16px',
                        height: '16px',
                        borderRadius: '4px',
                        background: 'linear-gradient(135deg, hsl(250, 80%, 60%) 0%, hsl(180, 70%, 45%) 100%)',
                    }} />
                    <span style={{ fontSize: '0.875rem', color: 'var(--text-main)', fontWeight: 500 }}>
                        Booked Sessions
                    </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{
                        width: '16px',
                        height: '16px',
                        borderRadius: '4px',
                        background: 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)',
                    }} />
                    <span style={{ fontSize: '0.875rem', color: 'var(--text-main)', fontWeight: 500 }}>
                        Missed Sessions
                    </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{
                        width: '16px',
                        height: '16px',
                        borderRadius: '4px',
                        background: 'linear-gradient(135deg, hsl(142, 76%, 36%) 0%, hsl(142, 76%, 46%) 100%)',
                    }} />
                    <span style={{ fontSize: '0.875rem', color: 'var(--text-main)', fontWeight: 500 }}>
                        Personal Events
                    </span>
                </div>
                {onAddEvent && (
                    <div style={{
                        marginLeft: 'auto',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.5rem 1rem',
                        backgroundColor: 'white',
                        borderRadius: 'var(--radius-md)',
                        fontSize: '0.875rem',
                        color: 'var(--text-muted)',
                        border: '1px solid var(--border-color)',
                    }}>
                        <FaPlus size={12} />
                        <span>Click any time slot to add event</span>
                    </div>
                )}
            </div>

            {/* Calendar */}
            <div style={{ padding: '1.5rem', minHeight: '600px' }}>
                <Calendar
                    localizer={localizer}
                    events={events}
                    startAccessor="start"
                    endAccessor="end"
                    style={{ height: 600 }}
                    onSelectEvent={handleSelectEvent}
                    onSelectSlot={handleSelectSlot}
                    selectable={true}
                    views={['month', 'week', 'day', 'agenda']}
                    defaultView="week"
                    eventPropGetter={eventStyleGetter}
                    tooltipAccessor={event => event.title}
                />
            </div>
        </div>
    );
};

export default TaskCalendar;
