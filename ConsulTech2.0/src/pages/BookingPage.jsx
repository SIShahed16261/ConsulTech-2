import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import Swal from 'sweetalert2';
import { formatDateForDisplay } from '../utils/dateUtils';

const BookingPage = () => {
    const { expertId } = useParams();
    const { experts, bookings, addBooking, getExpertAvailability } = useData();
    const { user } = useAuth();
    const navigate = useNavigate();

    const expert = experts.find(e => e.id === expertId);
    const [selectedSlot, setSelectedSlot] = useState(null);
    const [subject, setSubject] = useState('');
    const [availableSlots, setAvailableSlots] = useState([]);
    const [loadingSlots, setLoadingSlots] = useState(true);

    useEffect(() => {
        const loadAvailability = async () => {
            if (expertId) {
                console.log('Fetching availability for expert:', expertId);
                setLoadingSlots(true);
                try {
                    const data = await getExpertAvailability(expertId);

                    if (data) {
                        // Get existing bookings for this expert
                        // We need to check against the 'bookings' from context which we already have
                        // Note: bookings might need to be refreshed or we rely on the context being up to date
                        const expertBookings = bookings.filter(b => b.expert_id === expertId);

                        const formatted = data.map(s => ({
                            id: s.id,
                            slotDate: s.slot_date,
                            startTime: s.start_time,
                            endTime: s.end_time
                        })).filter(slot => {
                            // Check if this specific date/time is already booked
                            const isBooked = expertBookings.some(b =>
                                b.booking_date === slot.slotDate &&
                                b.time === `${slot.startTime} - ${slot.endTime}`
                            );
                            return !isBooked;
                        });

                        console.log('Available Slots (Filtered):', formatted);
                        setAvailableSlots(formatted);
                    } else {
                        console.warn('No data returned from getExpertAvailability');
                    }
                } catch (err) {
                    console.error('Error in loadAvailability:', err);
                }
                setLoadingSlots(false);
            }
        };
        loadAvailability();
    }, [expertId, bookings]); // Add bookings to dependency array to re-calc if bookings change

    if (!expert) return <div className="container">Expert not found</div>;

    const handleBooking = () => {
        if (!user) {
            Swal.fire({
                title: "Login Required",
                text: "You must be logged in to book a session.",
                icon: "info",
                draggable: true
            });
            return navigate('/login');
        }
        if (!selectedSlot) return Swal.fire("Missing Info", 'Please select a time slot', "warning");
        if (!subject) return Swal.fire("Missing Info", 'Please provide a subject', "warning");

        addBooking({
            expertId: expert.id,
            expertName: expert.name,
            learnerId: user.id,
            slot: selectedSlot,
            subject,
            date: new Date().toISOString() // In real app, we would select specific date based on day of week
        });

        // Context handles the actual saving alert, but we can show one here too or rely on context.
        // Keeping it consistent with previous code which had both.
        Swal.fire({
            title: "Success",
            text: "Booking Request Sent!",
            icon: "success",
            timer: 2000,
            draggable: true
        });
        navigate('/dashboard');
    };

    return (
        <div className="container" style={{ padding: '2rem 0', maxWidth: '800px' }}>
            <h2 style={{ marginBottom: '1rem' }}>Book a Session</h2>

            <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-md)' }}>
                <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '2rem', alignItems: 'center' }}>
                    <img src={expert.image} alt={expert.name} style={{ width: '80px', height: '80px', borderRadius: '50%' }} />
                    <div>
                        <h3 style={{ margin: 0 }}>{expert.name}</h3>
                        <p style={{ color: 'var(--text-muted)', margin: 0 }}>{expert.expertise} • ${expert.hourlyRate}/hr</p>
                    </div>
                </div>

                <div style={{ marginBottom: '2rem' }}>
                    <h4 style={{ marginBottom: '1rem' }}>Select a Time Slot</h4>

                    {loadingSlots ? (
                        <p>Loading available slots...</p>
                    ) : availableSlots.length === 0 ? (
                        <p style={{ color: 'var(--text-muted)' }}>This expert has no available slots.</p>
                    ) : (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                            {availableSlots.map(slot => (
                                <button
                                    key={slot.id}
                                    onClick={() => setSelectedSlot(slot)}
                                    style={{
                                        padding: '1rem',
                                        border: selectedSlot?.id === slot.id ? '2px solid var(--primary-color)' : '1px solid var(--border-color)',
                                        borderRadius: 'var(--radius-md)',
                                        backgroundColor: selectedSlot?.id === slot.id ? '#eff6ff' : 'white',
                                        cursor: 'pointer',
                                        textAlign: 'center',
                                        minWidth: '180px'
                                    }}
                                >
                                    <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>{formatDateForDisplay(slot.slotDate)}</div>
                                    <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{slot.startTime} - {slot.endTime}</div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <div style={{ marginBottom: '2rem' }}>
                    <h4 style={{ marginBottom: '1rem' }}>Consultation Topic</h4>
                    <textarea
                        rows="4"
                        placeholder="Describe what you want to discuss..."
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        style={{ width: '100%', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', fontFamily: 'inherit' }}
                    />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                    <button onClick={() => navigate(-1)} className="btn btn-outline">Cancel</button>
                    <button onClick={handleBooking} className="btn btn-primary" disabled={!selectedSlot || !subject}>Confirm Booking</button>
                </div>
            </div>
        </div>
    );
};

export default BookingPage;
