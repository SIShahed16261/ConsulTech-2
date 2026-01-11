import React, { useMemo } from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

const localizer = momentLocalizer(moment);

const TaskCalendar = ({ bookings = [], personalEvents = [], role, onAddEvent }) => {
    const navigate = useNavigate();

    // Transform bookings to events
    const events = useMemo(() => {
        const bookingEvents = bookings.map(booking => {
            try {
                const [startStr, endStr] = booking.time.split(' - ');
                const dayName = booking.date;
                const targetDay = moment().day(dayName);

                const [startHours, startMinutes] = startStr.split(':').map(Number);
                const startDate = targetDay.clone().hour(startHours).minute(startMinutes).toDate();

                const [endHours, endMinutes] = endStr.split(':').map(Number);
                const endDate = targetDay.clone().hour(endHours).minute(endMinutes).toDate();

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

    const handleSelectEvent = (event) => {
        if (event.type === 'booking') {
            navigate(`/booking/${event.id}`);
        } else {
            Swal.fire({
                title: event.title,
                text: event.resource.description || 'Personal Event',
                icon: 'info'
            });
        }
    };

    const handleSelectSlot = async ({ start, end }) => {
        if (!onAddEvent) return;

        const { value: title } = await Swal.fire({
            title: 'Add Personal Event',
            input: 'text',
            inputLabel: 'Event Title',
            showCancelButton: true,
            inputValidator: (value) => {
                if (!value) return 'You need to write something!';
            }
        });

        if (title) {
            try {
                await onAddEvent({
                    title,
                    start: start.toISOString(),
                    end: end.toISOString(),
                    description: 'Added via calendar'
                });
                Swal.fire('Saved!', 'Your event has been added.', 'success');
            } catch (err) {
                Swal.fire('Error', err.message, 'error');
            }
        }
    };

    const eventStyleGetter = (event) => {
        let backgroundColor = '#3174ad';
        if (event.type === 'personal') {
            backgroundColor = '#10b981'; // Green for personal
        }
        return {
            style: {
                backgroundColor
            }
        };
    };

    return (
        <div style={{ height: 600, backgroundColor: 'white', padding: '1rem', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <Calendar
                localizer={localizer}
                events={events}
                startAccessor="start"
                endAccessor="end"
                style={{ height: '100%' }}
                onSelectEvent={handleSelectEvent}
                onSelectSlot={handleSelectSlot}
                selectable={true}
                views={['month', 'week', 'day', 'agenda']}
                defaultView="week"
                eventPropGetter={eventStyleGetter}
                tooltipAccessor={event => event.title}
            />
        </div>
    );
};

export default TaskCalendar;
