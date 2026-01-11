import React, { useEffect, useRef, useState } from 'react';
import Peer from 'peerjs';
import { supabase } from '../../supabase';
import { useAuth } from '../../context/AuthContext';
import Swal from 'sweetalert2';

const VideoCall = ({ bookingId }) => {
    const { user } = useAuth();
    const [myPeerId, setMyPeerId] = useState('');
    const [remotePeerId, setRemotePeerId] = useState('');
    const [callStatus, setCallStatus] = useState('Connecting...'); // Connecting, Waiting, Connected, Ended

    const myVideoRef = useRef(null);
    const remoteVideoRef = useRef(null);
    const peerInstance = useRef(null);

    // Controls
    const [micOn, setMicOn] = useState(true);
    const [camOn, setCamOn] = useState(true);

    useEffect(() => {
        const peer = new Peer();

        peer.on('open', (id) => {
            console.log('My Peer ID:', id);
            setMyPeerId(id);
            setCallStatus('Waiting for peer...');

            // Broadcast my ID to the room so others can call me
            broadcastPeerId(id);
        });

        peer.on('call', (call) => {
            console.log('Receiving call...');
            navigator.mediaDevices.getUserMedia({ video: true, audio: true })
                .then((stream) => {
                    setMyStream(stream);
                    call.answer(stream); // Answer with my stream
                    call.on('stream', (remoteStream) => {
                        console.log('Received remote stream');
                        if (remoteVideoRef.current) {
                            remoteVideoRef.current.srcObject = remoteStream;
                            setCallStatus('Connected');
                        }
                    });
                })
                .catch(err => {
                    console.error('Failed to get local stream', err);
                    Swal.fire("Error", "Could not access Camera/Mic", "error");
                });
        });

        peerInstance.current = peer;

        // Cleanup
        return () => {
            peer.destroy();
        };
    }, []);

    const setMyStream = (stream) => {
        if (myVideoRef.current) {
            myVideoRef.current.srcObject = stream;
        }
    };

    // Signaling: Listen for other peer's ID
    useEffect(() => {
        const channel = supabase.channel(`signaling:${bookingId}`)
            .on('broadcast', { event: 'peer-id' }, ({ payload }) => {
                if (payload.senderId !== user.id && payload.peerId) {
                    console.log('Received Peer ID from:', payload.senderId);
                    setRemotePeerId(payload.peerId);
                    // If we are ready and they are ready, initiate call (simple logic: Expert calls Learner or whoever joins last calls)
                    // For simplicity: If I have a peer instance, and I see a new peer, I can try to call them if not already connected.
                    initiateCall(payload.peerId);
                }
            })
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [bookingId, myPeerId]);

    const broadcastPeerId = async (id) => {
        await supabase.channel(`signaling:${bookingId}`).send({
            type: 'broadcast',
            event: 'peer-id',
            payload: { peerId: id, senderId: user.id }
        });
    };

    const initiateCall = (remoteId) => {
        // Simple logic: Just try to call whenever we see an ID. 
        // Real apps handle "already in call" checks more robustly.
        if (!peerInstance.current) return;

        navigator.mediaDevices.getUserMedia({ video: true, audio: true })
            .then((stream) => {
                setMyStream(stream);
                const call = peerInstance.current.call(remoteId, stream);
                call.on('stream', (remoteStream) => {
                    if (remoteVideoRef.current) {
                        remoteVideoRef.current.srcObject = remoteStream;
                        setCallStatus('Connected');
                    }
                });
            })
            .catch(err => console.error('Error getting stream:', err));
    };

    const toggleMic = () => {
        const stream = myVideoRef.current?.srcObject;
        if (stream) {
            stream.getAudioTracks().forEach(track => track.enabled = !micOn);
            setMicOn(!micOn);
        }
    };

    const toggleCam = () => {
        const stream = myVideoRef.current?.srcObject;
        if (stream) {
            stream.getVideoTracks().forEach(track => track.enabled = !camOn);
            setCamOn(!camOn);
        }
    };

    return (
        <div style={{ width: '100%', height: '100%', position: 'relative', backgroundColor: 'black', overflow: 'hidden' }}>
            {/* Remote Video (Full Screen) */}
            <video
                ref={remoteVideoRef}
                autoPlay
                playsInline
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            {callStatus !== 'Connected' && (
                <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: 'white' }}>
                    {callStatus}
                </div>
            )}

            {/* Local Video (PiP) */}
            <video
                ref={myVideoRef}
                autoPlay
                playsInline
                muted // Mute self
                style={{
                    position: 'absolute',
                    bottom: '20px',
                    right: '20px',
                    width: '150px',
                    height: '100px',
                    objectFit: 'cover',
                    borderRadius: '8px',
                    border: '2px solid white',
                    backgroundColor: '#333'
                }}
            />

            {/* Controls */}
            <div style={{ position: 'absolute', bottom: '20px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '1rem' }}>
                <button onClick={toggleMic} style={btnStyle(micOn)}>{micOn ? 'Mic On' : 'Mic Off'}</button>
                <button onClick={toggleCam} style={btnStyle(camOn)}>{camOn ? 'Cam On' : 'Cam Off'}</button>
            </div>
        </div>
    );
};

const btnStyle = (isOn) => ({
    padding: '0.8rem 1.2rem',
    borderRadius: '30px',
    border: 'none',
    backgroundColor: isOn ? 'rgba(59, 130, 246, 0.9)' : 'rgba(239, 68, 68, 0.9)',
    color: 'white',
    cursor: 'pointer',
    fontWeight: 600
});

export default VideoCall;
