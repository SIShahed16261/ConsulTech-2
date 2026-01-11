import emailjs from '@emailjs/browser';
import Swal from 'sweetalert2';

// Initialize EmailJS
try {
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
    if (publicKey) {
        emailjs.init(publicKey);
    } else {
        console.warn('EmailJS Public Key is missing in .env');
    }
} catch (error) {
    console.error('Failed to initialize EmailJS:', error);
}

const sendEmail = async (templateParams) => {
    const serviceID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const templateID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;

    if (!serviceID || !templateID) {
        console.warn('[EmailService] Service ID or Template ID missing. Falling back to simulation.');
        console.log('[EmailService Simulation]', templateParams);
        return true;
    }

    try {
        await emailjs.send(serviceID, templateID, templateParams);
        console.log('[EmailService] Email sent successfully!', templateParams);
        return true;
    } catch (error) {
        console.error('[EmailService] Failed to send email:', error);
        // Fallback or user notification could go here
        return false;
    }
};

export const notifyBookingCreated = (booking, learnerEmail, expertEmail) => {
    // We send two emails: one to learner, one to expert.
    // Ideally, you'd use two different templates or a single template with conditional logic,
    // but for simplicity, we'll send a generic "Notification" or specific params if the template supports it.

    // Config: We assume the template accepts: { to_email, to_name, subject, message, link }

    // 1. To Learner
    const learnerParams = {
        to_email: learnerEmail,
        to_name: 'Learner', // Could be name if we had it handy
        subject: `Booking Confirmed: ${booking.subject}`,
        message: `Your session with the expert is confirmed for ${booking.date} at ${booking.time}.`,
        link: `${window.location.origin}/booking/${booking.id || ''}`
    };

    // 2. To Expert
    const expertParams = {
        to_email: expertEmail,
        to_name: 'Expert',
        subject: `New Booking: ${booking.subject}`,
        message: `You have a new session booked for ${booking.date} at ${booking.time}.`,
        link: `${window.location.origin}/booking/${booking.id || ''}`
    };

    // Execute
    Promise.all([
        sendEmail(learnerParams),
        sendEmail(expertParams)
    ]);
};

export const notifyBookingCancelled = (booking, learnerEmail, expertEmail) => {
    const params = {
        to_email: learnerEmail, // And Expert
        to_name: 'User',
        subject: `Booking Cancelled: ${booking.subject}`,
        message: `The session for ${booking.date} at ${booking.time} has been cancelled.`,
        link: `${window.location.origin}/dashboard`
    };

    // Send to both separately
    sendEmail({ ...params, to_email: learnerEmail });
    sendEmail({ ...params, to_email: expertEmail });
};
