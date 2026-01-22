import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import Swal from 'sweetalert2';
import { getTodayString, formatDateForDisplay } from '../../utils/dateUtils';

const AvailabilityForm = () => {
    const { user } = useAuth();
    const { getExpertAvailability, addAvailabilitySlot, removeAvailabilitySlot } = useData();

    const [slots, setSlots] = useState([]);
    const [slotDate, setSlotDate] = useState(getTodayString());
    const [startTime, setStartTime] = useState('09:00');
    const [endTime, setEndTime] = useState('11:00');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (user) {
            loadSlots();
        }
    }, [user]);

    const loadSlots = async () => {
        setLoading(true);
        const data = await getExpertAvailability(user.id);
        // Map DB fields to UI fields
        setSlots(data.map(s => ({
            id: s.id,
            slotDate: s.slot_date,
            startTime: s.start_time,
            endTime: s.end_time
        })));
        setLoading(false);
    };

    const addSlot = async (e) => {
        e.preventDefault();
        setError('');

        // 1. Basic validation: End time must be after start time
        if (endTime <= startTime) {
            setError('End time must be after start time.');
            return;
        }

        // 1.1 Duration validation: Max 2 hours
        const [startH, startM] = startTime.split(':').map(Number);
        const [endH, endM] = endTime.split(':').map(Number);
        const durationMinutes = (endH * 60 + endM) - (startH * 60 + startM);

        if (durationMinutes > 120) {
            setError('Availability slots cannot exceed 2 hours.');
            return;
        }

        // 2. Conflict check: Prevent overlapping slots on the same date
        const hasOverlap = slots.some(s => {
            // Only check slots on the same date
            if (s.slotDate !== slotDate) return false;

            // Check for time overlaps
            const newStart = startTime;
            const newEnd = endTime;
            const existingStart = s.startTime;
            const existingEnd = s.endTime;

            return (
                (newStart >= existingStart && newStart < existingEnd) || // New starts inside existing
                (newEnd > existingStart && newEnd <= existingEnd) ||     // New ends inside existing
                (newStart <= existingStart && newEnd >= existingEnd)     // Existing is wrapped by new
            );
        });

        if (hasOverlap) {
            setError(`This slot overlaps with an existing availability slot on ${slotDate}.`);
            return;
        }

        setLoading(true);

        try {
            const newSlotData = { slotDate, startTime, endTime };
            const savedSlot = await addAvailabilitySlot(user.id, newSlotData);

            // Update local UI
            setSlots([...slots, {
                id: savedSlot.id,
                slotDate: savedSlot.slot_date,
                startTime: savedSlot.start_time,
                endTime: savedSlot.end_time
            }]);

            // Reset form
            setSlotDate(getTodayString());
            setStartTime('09:00');
            setEndTime('11:00');
        } catch (err) {
            console.error(err);
            setError('Failed to save slot. ' + err.message);
        }
        setLoading(false);
    };

    const removeSlot = async (id) => {
        const result = await Swal.fire({
            title: "Are you sure?",
            text: "Remove this availability slot?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            cancelButtonColor: "#3085d6",
            confirmButtonText: "Yes, delete it!"
        });

        if (!result.isConfirmed) return;

        try {
            await removeAvailabilitySlot(id);
            setSlots(slots.filter(s => s.id !== id));
            Swal.fire({
                title: "Deleted!",
                text: "Slot has been removed.",
                icon: "success",
                timer: 1500
            });
        } catch (err) {
            Swal.fire("Error", 'Failed to delete slot: ' + err.message, "error");
        }
    };

    return (
        <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)' }}>
            <h3>Manage Availability</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1rem', fontSize: '0.9rem' }}>
                Set your weekly availability for learners to book sessions.
            </p>

            {error && <div style={{ color: 'red', marginBottom: '1rem', fontSize: '0.9rem' }}>{error}</div>}

            <form onSubmit={addSlot} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.3rem' }}>Date</label>
                    <input
                        type="date"
                        value={slotDate}
                        min={getTodayString()}
                        onChange={(e) => setSlotDate(e.target.value)}
                        style={{ padding: '0.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}
                        required
                    />
                </div>
                <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.3rem' }}>Start Time</label>
                    <input
                        type="time"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        style={{ padding: '0.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}
                    />
                </div>
                <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.3rem' }}>End Time</label>
                    <input
                        type="time"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        style={{ padding: '0.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}
                    />
                </div>
                <button type="submit" className="btn btn-outline" style={{ padding: '0.5rem 1rem' }} disabled={loading}>
                    {loading ? 'Saving...' : 'Add Slot'}
                </button>
            </form>

            <div>
                <h4>Current Slots {loading && '(Syncing...)'}</h4>
                {slots.length === 0 && !loading ? (
                    <p style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>No availability set.</p>
                ) : (
                    <ul style={{ listStyle: 'none', padding: 0, marginTop: '0.5rem' }}>
                        {slots.map(slot => (
                            <li key={slot.id} style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                padding: '0.75rem',
                                borderBottom: '1px solid var(--border-color)',
                                alignItems: 'center'
                            }}>
                                <span>
                                    <strong>{formatDateForDisplay(slot.slotDate)}</strong>
                                    <br />
                                    {slot.startTime} - {slot.endTime}
                                </span>
                                <button
                                    onClick={() => removeSlot(slot.id)}
                                    style={{ color: '#ef4444', fontSize: '0.85rem', fontWeight: 600 }}
                                >
                                    Remove
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
};

export default AvailabilityForm;
