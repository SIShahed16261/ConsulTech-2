import React, { useRef, useState, useEffect } from 'react';
import { supabase } from '../../supabase';

const Whiteboard = ({ bookingId }) => {
    const canvasRef = useRef(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [color, setColor] = useState('#000000');

    // Canvas Context
    const ctxRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        // Set canvas size to match container
        canvas.width = canvas.parentElement.clientWidth;
        canvas.height = canvas.parentElement.clientHeight;

        const ctx = canvas.getContext('2d');
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 3;
        ctxRef.current = ctx;

        // Resize handler
        const handleResize = () => {
            // Optional: Save content before resize and restore it
            // For now, simpler implementation: just resize (might clear content)
            // canvas.width = canvas.parentElement.clientWidth;
            // canvas.height = canvas.parentElement.clientHeight;
        };
        window.addEventListener('resize', handleResize);

        // Realtime Subscription for Drawing Events
        const channel = supabase.channel(`whiteboard:${bookingId}`)
            .on('broadcast', { event: 'draw' }, ({ payload }) => {
                drawOnCanvas(payload);
            })
            .on('broadcast', { event: 'clear' }, () => {
                clearCanvas(false);
            })
            .subscribe();

        return () => {
            window.removeEventListener('resize', handleResize);
            supabase.removeChannel(channel);
        };
    }, [bookingId]);

    const startDrawing = ({ nativeEvent }) => {
        const { offsetX, offsetY } = nativeEvent;
        ctxRef.current.beginPath();
        ctxRef.current.moveTo(offsetX, offsetY);
        setIsDrawing(true);
    };

    const finishDrawing = () => {
        ctxRef.current.closePath();
        setIsDrawing(false);
    };

    const draw = ({ nativeEvent }) => {
        if (!isDrawing) return;
        const { offsetX, offsetY } = nativeEvent;

        // Draw locally
        ctxRef.current.strokeStyle = color;
        ctxRef.current.lineTo(offsetX, offsetY);
        ctxRef.current.stroke();

        // Broadcast to others
        // We need to send the previous point too for smooth lines, but simpler approach:
        // Client receives "lineTo" command. 
        // For better syncing, we usually send {x0, y0, x1, y1}. 
        // Here we rely on "path" state being similar if we send frequent updates. 
        // A robust way: send just the point and let remote connect the dots? 
        // Or better: send the line segment from last position.

        // Let's Broadcast the segment
        // (Note: To do this perfectly we need to track last X/Y. `moveTo` set them initially)
        // For this prototype, we'll try a simple broadcast of the point.

        broadcastDraw({
            x: offsetX,
            y: offsetY,
            color: color,
            type: 'line'
            // Note: This naive approach might have gaps if we don't send "prevX, prevY".
            // Improved below:
        });
    };

    // Improved Draw Logic
    const lastPos = useRef({ x: 0, y: 0 });

    const startDrawingImproved = ({ nativeEvent }) => {
        const { offsetX, offsetY } = nativeEvent;
        lastPos.current = { x: offsetX, y: offsetY };
        setIsDrawing(true);
    };

    const drawImproved = ({ nativeEvent }) => {
        if (!isDrawing) return;
        const { offsetX, offsetY } = nativeEvent;

        const segment = {
            x0: lastPos.current.x,
            y0: lastPos.current.y,
            x1: offsetX,
            y1: offsetY,
            color: color
        };

        // Draw Local
        drawOnCanvas(segment);

        // Broadcast
        supabase.channel(`whiteboard:${bookingId}`).send({
            type: 'broadcast',
            event: 'draw',
            payload: segment
        });

        lastPos.current = { x: offsetX, y: offsetY };
    };

    const drawOnCanvas = (segment) => {
        if (!ctxRef.current) return;
        ctxRef.current.beginPath();
        ctxRef.current.strokeStyle = segment.color;
        ctxRef.current.moveTo(segment.x0, segment.y0);
        ctxRef.current.lineTo(segment.x1, segment.y1);
        ctxRef.current.stroke();
        ctxRef.current.closePath();
    };

    const clearCanvas = (emit = true) => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (emit) {
            supabase.channel(`whiteboard:${bookingId}`).send({
                type: 'broadcast',
                event: 'clear',
                payload: {}
            });
        }
    };

    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: 'white' }}>
            <div style={{ padding: '0.5rem', borderBottom: '1px solid #ddd', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <span style={{ fontWeight: 'bold' }}>Whiteboard</span>
                <input
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    style={{ border: 'none', width: '30px', height: '30px', cursor: 'pointer' }}
                />
                <button onClick={() => clearCanvas(true)} style={{ padding: '0.3rem 0.6rem', border: '1px solid #ccc', borderRadius: '4px', cursor: 'pointer', background: '#f5f5f5' }}>Clear</button>
            </div>
            <div style={{ flex: 1, position: 'relative', overflow: 'hidden', cursor: 'crosshair' }}>
                <canvas
                    ref={canvasRef}
                    onMouseDown={startDrawingImproved}
                    onMouseUp={finishDrawing}
                    onMouseLeave={finishDrawing}
                    onMouseMove={drawImproved}
                    style={{ display: 'block' }}
                />
            </div>
        </div>
    );
};

export default Whiteboard;
