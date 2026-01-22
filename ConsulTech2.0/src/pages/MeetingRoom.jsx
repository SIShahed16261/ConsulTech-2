import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../supabase';
import Swal from 'sweetalert2';
import VideoCall from '../components/meeting/VideoCall';
import Whiteboard from '../components/meeting/Whiteboard';
import { parseDateTime } from '../utils/dateUtils';

const MeetingRoom = () => {
    const { bookingId } = useParams();
    const { bookings, completeBooking } = useData();
    const { user } = useAuth();
    const navigate = useNavigate();

    const booking = bookings.find(b => b.id === bookingId);

    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [uploading, setUploading] = useState(false);
    const messagesEndRef = useRef(null);
    const [activeTab, setActiveTab] = useState('video'); // video | whiteboard

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Supabase Realtime for Messages
    useEffect(() => {
        if (!bookingId) return;

        // Channel for this specific room
        const channel = supabase
            .channel(`room:${bookingId}`)
            .on('broadcast', { event: 'message' }, ({ payload }) => {
                setMessages((prev) => [...prev, payload]);
            })
            .subscribe((status) => {
                if (status === 'SUBSCRIBED') {
                    // console.log('Connected to chat room');
                }
            });

        return () => {
            supabase.removeChannel(channel);
        };
    }, [bookingId]);

    if (!booking) return <div className="container" style={{ padding: '2rem' }}>Loading Session...</div>;

    // Time Check Logic
    const [isAllowed, setIsAllowed] = useState(false);
    const [timeStatus, setTimeStatus] = useState('checking'); // checking, early, late, allowed

    useEffect(() => {
        if (!booking) return;

        const checkTime = () => {
            try {
                // booking.booking_date format: "YYYY-MM-DD"
                // booking.time format: "HH:MM - HH:MM"
                const [startStr, endStr] = booking.time.split(' - ');

                const startDateTime = parseDateTime(booking.booking_date, startStr);
                const endDateTime = parseDateTime(booking.booking_date, endStr);
                const now = new Date();

                // Allow 10 mins before
                const entryTime = new Date(startDateTime.getTime() - 10 * 60000);

                if (now < entryTime) {
                    setTimeStatus('early');
                    setIsAllowed(false);
                } else if (now > endDateTime) {
                    setTimeStatus('late');
                    setIsAllowed(false);
                } else {
                    setTimeStatus('allowed');
                    setIsAllowed(true);
                }
            } catch (err) {
                console.error('Time check error:', err);
                setIsAllowed(true);
            }
        };

        checkTime();
        const interval = setInterval(checkTime, 30000);
        return () => clearInterval(interval);
    }, [booking]);

    if (!isAllowed && timeStatus !== 'checking') {
        return (
            <div className="container" style={{ padding: '4rem', textAlign: 'center' }}>
                <div style={{ maxWidth: '500px', margin: '0 auto', backgroundColor: 'white', padding: '2rem', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-md)' }}>
                    <h2 style={{ color: 'var(--primary-color)', marginBottom: '1rem' }}>Session Locked</h2>
                    {timeStatus === 'early' && (
                        <>
                            <p style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>The session has not started yet.</p>
                            <p style={{ color: 'var(--text-muted)' }}>You can join 10 minutes before the scheduled time: <strong>{booking.time}</strong></p>
                        </>
                    )}
                    {timeStatus === 'late' && (
                        <>
                            <p style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>This session has ended.</p>
                            <p style={{ color: 'var(--text-muted)' }}>Scheduled time was: <strong>{booking.time}</strong></p>
                        </>
                    )}
                    <button onClick={() => navigate(-1)} className="btn btn-primary" style={{ marginTop: '1.5rem' }}>
                        Go Back
                    </button>
                </div>
            </div>
        );
    }

    const sendMessage = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const newMessage = {
            id: Date.now(),
            bookingId,
            text: input,
            sender: user?.user_metadata?.name || 'User',
            senderId: user?.id,
            createdAt: new Date().toISOString(),
            type: 'text'
        };

        await supabase.channel(`room:${bookingId}`).send({
            type: 'broadcast',
            event: 'message',
            payload: newMessage
        });

        setMessages((prev) => [...prev, newMessage]);
        setInput('');
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploading(true);
        try {
            const fileName = `chat/${bookingId}/${Date.now()}_${file.name}`;
            const { error } = await supabase.storage
                .from('chat_files')
                .upload(fileName, file);

            if (error) throw error;

            const { data: { publicUrl } } = supabase.storage
                .from('chat_files')
                .getPublicUrl(fileName);

            const fileMessage = {
                id: Date.now(),
                bookingId,
                text: `Shared a file: ${file.name}`,
                fileUrl: publicUrl,
                fileName: file.name,
                sender: user?.user_metadata?.name || 'User',
                senderId: user?.id,
                createdAt: new Date().toISOString(),
                type: 'file'
            };

            await supabase.channel(`room:${bookingId}`).send({
                type: 'broadcast',
                event: 'message',
                payload: fileMessage
            });

            setMessages((prev) => [...prev, fileMessage]);
        } catch (err) {
            console.error(err);
            Swal.fire({
                title: "Upload Failed",
                text: 'File upload failed: ' + err.message,
                icon: "error",
                draggable: true
            });
        }
        setUploading(false);
    };

    return (
        <div style={{ height: 'calc(100vh - 64px)', display: 'flex' }}>
            {/* Main Area */}
            <div style={{ flex: 1, backgroundColor: '#1a1a1a', display: 'flex', flexDirection: 'column' }}>
                {/* Toolbar */}
                <div style={{ padding: '0.5rem 1rem', borderBottom: '1px solid #333', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#222' }}>
                    <h2 style={{ color: 'white', margin: 0, fontSize: '1.2rem' }}>{booking.subject}</h2>
                    <div style={{ display: 'flex', backgroundColor: '#333', borderRadius: 'var(--radius-md)', padding: '2px' }}>
                        <button
                            onClick={() => setActiveTab('video')}
                            style={{
                                padding: '0.5rem 1rem',
                                border: 'none',
                                borderRadius: 'var(--radius-sm)',
                                backgroundColor: activeTab === 'video' ? 'var(--primary-color)' : 'transparent',
                                color: 'white',
                                cursor: 'pointer'
                            }}
                        >
                            Video Call
                        </button>
                        <button
                            onClick={() => setActiveTab('whiteboard')}
                            style={{
                                padding: '0.5rem 1rem',
                                border: 'none',
                                borderRadius: 'var(--radius-sm)',
                                backgroundColor: activeTab === 'whiteboard' ? 'var(--primary-color)' : 'transparent',
                                color: 'white',
                                cursor: 'pointer'
                            }}
                        >
                            Whiteboard
                        </button>
                    </div>
                    <button
                        onClick={async () => {
                            if (window.confirm("End session?")) {
                                // Mark booking as completed
                                await completeBooking(bookingId);
                                navigate(`/feedback/${bookingId}`);
                            }
                        }}
                        style={{
                            padding: '0.5rem 1rem',
                            borderRadius: '4px',
                            backgroundColor: '#ef4444',
                            color: 'white',
                            border: 'none',
                            cursor: 'pointer'
                        }}
                    >
                        End Session
                    </button>
                </div>

                {/* Content Area */}
                <div style={{ flex: 1, position: 'relative' }}>
                    {/* Video Call (Always mounted to keep connection, hidden via CSS if needed) */}
                    <div style={{ width: '100%', height: '100%', display: activeTab === 'video' ? 'block' : 'none' }}>
                        <VideoCall bookingId={bookingId} />
                    </div>

                    {/* Whiteboard */}
                    {activeTab === 'whiteboard' && (
                        <div style={{ width: '100%', height: '100%' }}>
                            <Whiteboard bookingId={bookingId} />
                        </div>
                    )}
                </div>
            </div>

            {/* Sidebar (Chat & Materials) */}
            <div style={{ width: '350px', backgroundColor: 'var(--surface-color)', borderLeft: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column' }}>
                <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)' }}>
                    <h3 style={{ margin: 0 }}>Live Chat</h3>
                </div>

                <div style={{ flex: 1, padding: '1rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {messages.map(msg => (
                        <div key={msg.id} style={{
                            alignSelf: msg.senderId === user?.id ? 'flex-end' : 'flex-start',
                            backgroundColor: msg.senderId === user?.id ? '#dbeafe' : '#f3f4f6',
                            padding: '0.5rem 0.75rem',
                            borderRadius: '0.5rem',
                            maxWidth: '85%'
                        }}>
                            <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>{msg.sender}</div>

                            {msg.type === 'file' ? (
                                <a href={msg.fileUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary-color)', textDecoration: 'underline' }}>
                                    📎 {msg.fileName}
                                </a>
                            ) : (
                                <div>{msg.text}</div>
                            )}
                        </div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>

                <form onSubmit={sendMessage} style={{ padding: '1rem', borderTop: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <input
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Type a message..."
                            style={{ flex: 1, padding: '0.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}
                        />
                        <button type="submit" className="btn btn-primary" style={{ padding: '0.5rem' }}>Send</button>
                    </div>
                </form>

                <div style={{ padding: '1rem', borderTop: '1px solid var(--border-color)' }}>
                    <label
                        className="btn btn-outline"
                        style={{ width: '100%', fontSize: '0.85rem', display: 'block', textAlign: 'center', cursor: uploading ? 'wait' : 'pointer' }}
                    >
                        {uploading ? 'Uploading...' : '+ Share File / Material'}
                        <input type="file" onChange={handleFileUpload} style={{ display: 'none' }} disabled={uploading} />
                    </label>
                </div>
            </div>
        </div>
    );
};

export default MeetingRoom;
