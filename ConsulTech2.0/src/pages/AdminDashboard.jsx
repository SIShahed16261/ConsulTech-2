import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import Swal from 'sweetalert2';
import moment from 'moment';
import { parseDateTime } from '../utils/dateUtils';

const AdminDashboard = () => {
    const [view, setView] = useState('pending'); // 'pending', 'users', 'monitor'
    const [pendingExperts, setPendingExperts] = useState([]);
    const [allUsers, setAllUsers] = useState([]);
    const [allBookings, setAllBookings] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchData();
    }, [view]);

    // DEBUG: Get total count
    const [debugCount, setDebugCount] = useState(0);

    const fetchData = async () => {
        setLoading(true);

        // DEBUG: count all
        const { count, error: countError } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
        setDebugCount(countError ? countError.message : count);

        if (view === 'pending') {
            const { data } = await supabase.from('profiles').select('*').eq('role', 'expert').eq('status', 'pending');
            setPendingExperts(data || []);
        } else if (view === 'users') {
            // Fix: 'profiles' table might not have 'created_at', so order by name
            const { data } = await supabase.from('profiles').select('*').order('name', { ascending: true });
            setAllUsers(data || []);
        } else if (view === 'monitor') {
            const { data: bookings } = await supabase.from('bookings').select('*').order('created_at', { ascending: false });
            const { data: profiles } = await supabase.from('profiles').select('id, name, email');

            // Map names to bookings
            const mappedBookings = (bookings || []).map(b => ({
                ...b,
                expertName: profiles?.find(p => p.id === b.expert_id)?.name || 'Unknown',
                learnerName: profiles?.find(p => p.id === b.learner_id)?.name || 'Unknown'
            }));
            setAllBookings(mappedBookings);
        }
        setLoading(false);
    };

    const approveExpert = async (id) => {
        const { error } = await supabase.from('profiles').update({ status: 'active' }).eq('id', id);
        if (!error) {
            Swal.fire({
                title: "Success",
                text: "Expert approved!",
                icon: "success",
                draggable: true
            });
            fetchData();
        }
    };

    const rejectExpert = async (id) => {
        const result = await Swal.fire({
            title: "Reject Application?",
            text: "This action cannot be undone.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            confirmButtonText: "Yes, reject it"
        });

        if (!result.isConfirmed) return;

        const { error } = await supabase.from('profiles').update({ status: 'rejected' }).eq('id', id);
        if (!error) {
            Swal.fire("Rejected", "Expert application rejected.", "success");
            fetchData();
        }
    };

    return (
        <div className="container" style={{ padding: '2rem 0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2 style={{ color: 'var(--primary-color)', margin: 0 }}>Admin Dashboard</h2>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button className={`btn ${view === 'pending' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setView('pending')}>Applications</button>
                    <button className={`btn ${view === 'users' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setView('users')}>All Users</button>
                    <button className={`btn ${view === 'monitor' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setView('monitor')}>System Monitor</button>
                </div>
            </div>

            <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)' }}>
                {loading && <p>Loading data...</p>}

                {!loading && view === 'pending' && (
                    <>
                        <h3 style={{ marginBottom: '1.5rem' }}>Pending Expert Applications</h3>
                        {pendingExperts.length === 0 ? <p>No pending applications.</p> : (
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ borderBottom: '2px solid var(--border-color)', textAlign: 'left' }}>
                                        <th style={{ padding: '0.75rem' }}>Name</th>
                                        <th style={{ padding: '0.75rem' }}>Expertise</th>
                                        <th style={{ padding: '0.75rem' }}>Status</th>
                                        <th style={{ padding: '0.75rem' }}>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {pendingExperts.map(expert => (
                                        <tr key={expert.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                            <td style={{ padding: '0.75rem' }}>{expert.name}</td>
                                            <td style={{ padding: '0.75rem' }}>{expert.expertise}</td>
                                            <td style={{ padding: '0.75rem' }}><span style={{ backgroundColor: '#fef3c7', color: '#92400e', padding: '0.2rem 0.6rem', borderRadius: '10px', fontSize: '0.85rem' }}>{expert.status}</span></td>
                                            <td style={{ padding: '0.75rem', display: 'flex', gap: '0.5rem' }}>
                                                <button onClick={() => approveExpert(expert.id)} className="btn btn-primary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.85rem' }}>Approve</button>
                                                <button onClick={() => rejectExpert(expert.id)} className="btn btn-outline" style={{ padding: '0.3rem 0.6rem', fontSize: '0.85rem', borderColor: 'red', color: 'red' }}>Reject</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </>
                )}

                {!loading && view === 'users' && (
                    <>
                        <h3 style={{ marginBottom: '1.5rem' }}>User Database</h3>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ borderBottom: '2px solid var(--border-color)', textAlign: 'left' }}>
                                    <th style={{ padding: '0.75rem' }}>Name</th>
                                    <th style={{ padding: '0.75rem' }}>Email</th>
                                    <th style={{ padding: '0.75rem' }}>Role</th>
                                    <th style={{ padding: '0.75rem' }}>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {allUsers.map(u => (
                                    <tr key={u.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                        <td style={{ padding: '0.75rem' }}>{u.name}</td>
                                        <td style={{ padding: '0.75rem' }}>{u.email}</td>
                                        <td style={{ padding: '0.75rem' }}><strong>{u.role}</strong></td>
                                        <td style={{ padding: '0.75rem' }}>{u.status || 'active'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </>
                )}

                {!loading && view === 'monitor' && (
                    <>
                        <h3 style={{ marginBottom: '1.5rem' }}>System Monitoring (Bookings)</h3>
                        {allBookings.length === 0 ? <p>No system activity yet.</p> : (
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ borderBottom: '2px solid var(--border-color)', textAlign: 'left' }}>
                                        <th style={{ padding: '0.75rem' }}>Expert Host</th>
                                        <th style={{ padding: '0.75rem' }}>Learner</th>
                                        <th style={{ padding: '0.75rem' }}>Date/Time</th>
                                        <th style={{ padding: '0.75rem' }}>Subject</th>
                                        <th style={{ padding: '0.75rem' }}>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {allBookings.map(b => (
                                        <tr key={b.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                            <td style={{ padding: '0.75rem' }}>{b.expertName}</td>
                                            <td style={{ padding: '0.75rem' }}>{b.learnerName}</td>
                                            <td style={{ padding: '0.75rem' }}>{b.date} @ {b.time}</td>
                                            <td style={{ padding: '0.75rem' }}>{b.subject}</td>
                                            <td style={{ padding: '0.75rem' }}>
                                                <span style={{
                                                    backgroundColor: b.status === 'upcoming' ? '#dbeafe' : '#f3f4f6',
                                                    color: b.status === 'upcoming' ? '#1e40af' : '#374151',
                                                    padding: '0.2rem 0.6rem', borderRadius: '10px', fontSize: '0.85rem'
                                                }}>
                                                    {(() => {
                                                        if (b.booking_date) {
                                                            const [endStr] = b.time.split(' - ').slice(1);
                                                            const endTime = parseDateTime(b.booking_date, endStr);
                                                            if (moment().isAfter(endTime)) return 'missed';
                                                        }
                                                        return b.status;
                                                    })()}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </>
                )}
            </div>

            {/* DEBUG INFO */}
            <div style={{ marginTop: '2rem', padding: '1rem', backgroundColor: '#333', color: '#0f0', fontFamily: 'monospace' }}>
                <p>DEBUG: Total Profiles in DB: {typeof debugCount === 'number' ? debugCount : `Error: ${debugCount}`}</p>
                <p>If this is 0, the Database is empty. Please Log Out and Log In again to trigger auto-fix.</p>
            </div>
        </div>
    );
};
export default AdminDashboard;
