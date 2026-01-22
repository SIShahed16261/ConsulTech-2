import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../supabase';
import Swal from 'sweetalert2';
import { notifyBookingCreated, notifyBookingCancelled } from '../utils/EmailService';
import { isPastDate, isPastDateTime, parseDateTime, formatDateForInput, getTodayString } from '../utils/dateUtils';

const DataContext = createContext(null);

export const DataProvider = ({ children }) => {
    const [experts, setExperts] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [personalEvents, setPersonalEvents] = useState([]);
    const [loading, setLoading] = useState(true);

    // Fetch Experts
    const fetchExperts = async () => {
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('role', 'expert');

        if (error) console.error('Error fetching experts:', error);
        else {
            const expertsList = data.map(expert => ({
                ...expert,
                image: expert.image || `https://api.dicebear.com/7.x/avataaars/svg?seed=${expert.name}`,
                availability: expert.availability || []
            }));
            setExperts(expertsList);
        }
    };

    // Fetch Bookings
    const fetchBookings = async () => {
        console.log('Fetching bookings...');
        const { data, error } = await supabase
            .from('bookings')
            .select(`
                *,
                expert:expert_id (name),
                learner:learner_id (name)
            `);

        if (error) {
            console.error('Error fetching bookings:', error);
        } else {
            const formattedData = data.map(b => ({
                ...b,
                expertName: b.expert?.name || 'Unknown Expert',
                learnerName: b.learner?.name || 'Unknown Learner'
            }));
            setBookings(formattedData);
        }
    };

    // Fetch Personal Events
    const fetchPersonalEvents = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data, error } = await supabase
            .from('personal_events')
            .select('*')
            .eq('user_id', user.id);

        if (error) console.error('Error fetching personal events:', error);
        else setPersonalEvents(data || []);
    };

    // Add Booking
    const addBooking = async (bookingData) => {
        try {
            // 1. Validate booking date is not in the past
            if (isPastDate(bookingData.slot.slotDate)) {
                throw new Error('Cannot book sessions for past dates.');
            }

            // 2. Conflict Check: Expert - check if this specific date/time is already booked
            const { data: expertConflicts, error: expertConflictError } = await supabase
                .from('bookings')
                .select('*')
                .eq('expert_id', bookingData.expertId)
                .eq('booking_date', bookingData.slot.slotDate)
                .eq('time', `${bookingData.slot.startTime} - ${bookingData.slot.endTime}`);

            if (expertConflictError) throw expertConflictError;
            if (expertConflicts.length > 0) throw new Error("This expert is already booked for this slot.");

            // 3. Conflict Check: Learner bookings - check for datetime overlaps
            const { data: learnerBookings, error: learnerConflictError } = await supabase
                .from('bookings')
                .select('*')
                .eq('learner_id', bookingData.learnerId)
                .eq('booking_date', bookingData.slot.slotDate);

            if (learnerConflictError) throw learnerConflictError;

            // Check for time overlaps on the same date
            const hasLearnerConflict = learnerBookings.some(b => {
                const [existingStart, existingEnd] = b.time.split(' - ');
                const newStart = bookingData.slot.startTime;
                const newEnd = bookingData.slot.endTime;

                return (
                    (newStart >= existingStart && newStart < existingEnd) ||
                    (newEnd > existingStart && newEnd <= existingEnd) ||
                    (newStart <= existingStart && newEnd >= existingEnd)
                );
            });

            if (hasLearnerConflict) {
                throw new Error("You already have another session scheduled at this time.");
            }

            // 4. Conflict Check: Learner personal events
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const { data: personalEventsData } = await supabase
                    .from('personal_events')
                    .select('*')
                    .eq('user_id', user.id);

                if (personalEventsData && personalEventsData.length > 0) {
                    // Use actual booking date and time
                    const bookingStart = parseDateTime(bookingData.slot.slotDate, bookingData.slot.startTime);
                    const bookingEnd = parseDateTime(bookingData.slot.slotDate, bookingData.slot.endTime);

                    // Check for conflicts with personal events
                    const hasPersonalConflict = personalEventsData.some(event => {
                        const eventStart = new Date(event.start_time);
                        const eventEnd = new Date(event.end_time);

                        return (
                            (bookingStart >= eventStart && bookingStart < eventEnd) ||
                            (bookingEnd > eventStart && bookingEnd <= eventEnd) ||
                            (bookingStart <= eventStart && bookingEnd >= eventEnd)
                        );
                    });

                    if (hasPersonalConflict) {
                        throw new Error("This time conflicts with one of your personal events. Please check your calendar.");
                    }
                }
            }

            const payload = {
                expert_id: bookingData.expertId,
                learner_id: bookingData.learnerId,
                subject: bookingData.subject,
                booking_date: bookingData.slot.slotDate,
                time: `${bookingData.slot.startTime} - ${bookingData.slot.endTime}`,
                status: 'upcoming'
            };

            const { error } = await supabase.from('bookings').insert([payload]);
            if (error) throw error;

            // Fetch Expert Email for notification
            const { data: expertProfile } = await supabase
                .from('profiles')
                .select('email')
                .eq('id', bookingData.expertId)
                .single();

            const expertEmail = expertProfile?.email || 'expert@example.com';
            const learnerEmail = user?.email || 'learner@example.com';

            notifyBookingCreated(payload, learnerEmail, expertEmail);

            Swal.fire({
                title: "Success",
                text: "Booking Confirmed and Saved!",
                icon: "success",
                draggable: true
            });
            fetchBookings();
        } catch (err) {
            console.error("Error adding booking: ", err);
            Swal.fire({ title: "Booking Failed", text: err.message, icon: "error", draggable: true });
        }
    };


    // Cancel Booking
    const cancelBooking = async (bookingId) => {
        try {
            // 1. Fetch Booking Details (for notification) before deletion
            const { data: bookingData } = await supabase
                .from('bookings')
                .select(`
                    *,
                    expert:expert_id(email),
                    learner:learner_id(email)
                `)
                .eq('id', bookingId)
                .single();

            // 2. Delete
            const { error, count } = await supabase
                .from('bookings')
                .delete({ count: 'exact' })
                .eq('id', bookingId);

            if (error) throw error;
            if (count === 0) {
                Swal.fire({ title: "Error", text: 'Could not delete booking.', icon: "error" });
                return;
            }

            Swal.fire({ title: "Deleted!", text: "Booking Removed Successfully.", icon: "success" });

            // 3. Notify
            if (bookingData) {
                const learnerEmail = bookingData.learner?.email;
                const expertEmail = bookingData.expert?.email;
                notifyBookingCancelled(
                    { subject: bookingData.subject, date: bookingData.date, time: bookingData.time },
                    learnerEmail,
                    expertEmail
                );
            }

            fetchBookings();
        } catch (err) {
            console.error("Error removing booking:", err);
            Swal.fire({ title: "Error", text: 'Failed to remove: ' + err.message, icon: "error" });
        }
    };

    // Complete Booking (mark as completed after session)
    const completeBooking = async (bookingId) => {
        try {
            const { error } = await supabase
                .from('bookings')
                .update({ status: 'completed' })
                .eq('id', bookingId);

            if (error) throw error;

            fetchBookings();
            return true;
        } catch (err) {
            console.error("Error completing booking:", err);
            return false;
        }
    };


    // Add Personal Event
    const addPersonalEvent = async (eventData) => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("Not authenticated");

        const { data, error } = await supabase
            .from('personal_events')
            .insert([{
                user_id: user.id,
                title: eventData.title,
                start_time: eventData.start,
                end_time: eventData.end,
                description: eventData.description
            }])
            .select()
            .single();

        if (error) throw error;
        setPersonalEvents([...personalEvents, data]);
        return data;
    };

    // Delete Personal Event
    const deletePersonalEvent = async (eventId) => {
        const { error } = await supabase
            .from('personal_events')
            .delete()
            .eq('id', eventId);

        if (error) throw error;
        setPersonalEvents(personalEvents.filter(e => e.id !== eventId));
    };

    // Update Personal Event
    const updatePersonalEvent = async (eventId, eventData) => {
        const { data, error } = await supabase
            .from('personal_events')
            .update({
                title: eventData.title,
                start_time: eventData.start,
                end_time: eventData.end,
                description: eventData.description
            })
            .eq('id', eventId)
            .select()
            .single();

        if (error) throw error;
        setPersonalEvents(personalEvents.map(e => e.id === eventId ? data : e));
        return data;
    };


    // Availability Helpers
    const getExpertAvailability = async (expertId) => {
        const today = getTodayString();

        const { data, error } = await supabase
            .from('availability')
            .select('*')
            .eq('expert_id', expertId)
            .eq('is_active', true)
            .gte('slot_date', today); // Only get future slots

        if (error) return [];

        // Additional client-side filter to remove expired slots
        const now = new Date();
        return (data || []).filter(slot => {
            const slotEnd = parseDateTime(slot.slot_date, slot.end_time);
            return slotEnd > now;
        });
    };

    const addAvailabilitySlot = async (userId, slotData) => {
        // 1. Validate date is not in the past
        if (isPastDate(slotData.slotDate)) {
            throw new Error('Cannot create availability slots for past dates.');
        }

        // 2. Validate duration (max 2 hours)
        const [startH, startM] = slotData.startTime.split(':').map(Number);
        const [endH, endM] = slotData.endTime.split(':').map(Number);
        const durationMinutes = (endH * 60 + endM) - (startH * 60 + startM);

        if (durationMinutes > 120) {
            throw new Error('Availability slots cannot exceed 2 hours.');
        }

        // 3. Conflict check: Fetch existing slots for this expert on this specific date
        const { data: existingSlots, error: fetchError } = await supabase
            .from('availability')
            .select('*')
            .eq('expert_id', userId)
            .eq('slot_date', slotData.slotDate);

        if (fetchError) throw fetchError;

        // 4. Check for time overlaps on the same date
        const hasOverlap = existingSlots.some(s => {
            const newStart = slotData.startTime;
            const newEnd = slotData.endTime;
            const existingStart = s.start_time;
            const existingEnd = s.end_time;

            return (
                (newStart >= existingStart && newStart < existingEnd) ||
                (newEnd > existingStart && newEnd <= existingEnd) ||
                (newStart <= existingStart && newEnd >= existingEnd)
            );
        });

        if (hasOverlap) {
            throw new Error(`Time conflict! This slot overlaps with an existing availability on ${slotData.slotDate}.`);
        }

        // 5. Insert the new slot
        const { data, error } = await supabase
            .from('availability')
            .insert([{
                expert_id: userId,
                slot_date: slotData.slotDate,
                start_time: slotData.startTime,
                end_time: slotData.endTime,
                is_recurring: false
            }])
            .select().single();

        if (error) throw error;
        return data;
    };

    const removeAvailabilitySlot = async (slotId) => {
        const { error } = await supabase.from('availability').delete().eq('id', slotId);
        if (error) throw error;
    };

    // Cleanup past unbooked slots
    const cleanupPastSlots = async () => {
        const now = new Date().toISOString();
        const today = getTodayString();

        // Get all past slots that are not booked
        const { data: pastSlots } = await supabase
            .from('availability')
            .select('id, slot_date, end_time')
            .lt('slot_date', today);

        if (!pastSlots || pastSlots.length === 0) return;

        // Check which ones are not booked
        const { data: bookings } = await supabase
            .from('bookings')
            .select('expert_id, booking_date, time');

        const unbookedSlotIds = pastSlots.filter(slot => {
            const isBooked = bookings?.some(b =>
                b.booking_date === slot.slot_date
            );
            return !isBooked;
        }).map(s => s.id);

        // Delete unbooked past slots
        if (unbookedSlotIds.length > 0) {
            await supabase
                .from('availability')
                .delete()
                .in('id', unbookedSlotIds);
        }
    };

    // Init
    useEffect(() => {
        const init = async () => {
            await fetchExperts();
            await fetchBookings();
            await fetchPersonalEvents();
            await cleanupPastSlots(); // Clean up past slots on init
            setLoading(false);
        };
        init();

        const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
            if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
                fetchBookings();
                fetchPersonalEvents();
            }
            if (event === 'SIGNED_OUT') {
                setBookings([]);
                setPersonalEvents([]);
            }
        });

        const subscription = supabase
            .channel('public:bookings')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, payload => {
                fetchBookings();
            })
            .subscribe();

        return () => {
            if (authListener && authListener.subscription) authListener.subscription.unsubscribe();
            supabase.removeChannel(subscription);
        };
    }, []);

    return (
        <DataContext.Provider value={{
            experts,
            bookings,
            personalEvents,
            addBooking,
            cancelBooking,
            completeBooking,
            getExpertAvailability,
            addAvailabilitySlot,
            removeAvailabilitySlot,
            cleanupPastSlots,
            addPersonalEvent,
            deletePersonalEvent,
            updatePersonalEvent
        }}>
            {!loading && children}
        </DataContext.Provider>
    );
};

export const useData = () => useContext(DataContext);
