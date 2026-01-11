import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaUserGraduate, FaChalkboardTeacher, FaComments, FaCalendarCheck, FaLaptop, FaShieldAlt } from 'react-icons/fa';

const Home = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (user) {
            if (user.user_metadata?.role === 'admin') navigate('/admin');
            else if (user.user_metadata?.role === 'expert') navigate('/expert/dashboard');
            else navigate('/dashboard');
        }
    }, [user, navigate]);

    return (
        <>
            {/* Hero Section */}
            <section style={{
                background: 'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-dark) 100%)',
                color: 'white',
                padding: '8rem 1rem',
                textAlign: 'center'
            }}>
                <div className="container">
                    <h1 style={{ fontSize: '3.5rem', marginBottom: '1.5rem', fontWeight: 800 }}>Master Your Skills with Expert Guidance</h1>
                    <p style={{ fontSize: '1.25rem', maxWidth: '700px', margin: '0 auto 2.5rem', opacity: 0.9 }}>
                        Connect with top-tier consultants for personalized learning, mentorship, and career advice. Experience seamless video consultations and material sharing.
                    </p>
                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                        <Link to="/experts" className="btn" style={{ backgroundColor: 'white', color: 'var(--primary-color)' }}>Find an Expert</Link>
                        <Link to="/signup" className="btn btn-outline" style={{ color: 'white', borderColor: 'white' }}>Become an Expert</Link>
                    </div>
                </div>
            </section>

            {/* About System */}
            <section style={{ padding: '5rem 1rem', backgroundColor: 'var(--bg-color)' }}>
                <div className="container" style={{ textAlign: 'center', maxWidth: '800px' }}>
                    <h2 style={{ fontSize: '2.5rem', color: 'var(--primary-color)', marginBottom: '1.5rem' }}>What is ConsulTech?</h2>
                    <p style={{ fontSize: '1.15rem', color: 'var(--text-muted)' }}>
                        ConsulTech is a comprehensive consultation platform designed to bridge the gap between ambitious learners and industry experts.
                        Whether you need help with complex topics, career guidance, or specialized skills, our system facilitates direct, secure, and effective communication through one-on-one scheduled video sessions.
                    </p>
                </div>
            </section>

            {/* Features */}
            <section style={{ padding: '5rem 1rem', backgroundColor: 'white' }}>
                <div className="container">
                    <h2 style={{ textAlign: 'center', fontSize: '2.5rem', marginBottom: '3rem' }}>Platform Features</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>

                        <FeatureCard
                            icon={<FaCalendarCheck size={40} />}
                            title="Easy Scheduling"
                            desc="Book 1 or 2-hour slots that fit your schedule perfectly. Real-time availability ensures no conflicts."
                        />
                        <FeatureCard
                            icon={<FaLaptop size={40} />}
                            title="Video & Chat"
                            desc="Integrated high-quality video conferencing and real-time chat for a seamless consultation experience."
                        />
                        <FeatureCard
                            icon={<FaChalkboardTeacher size={40} />}
                            title="Material Sharing"
                            desc="Experts can share class notes, PDFs, and videos directly within the platform for effective learning."
                        />
                        <FeatureCard
                            icon={<FaUserGraduate size={40} />}
                            title="Tailored Learning"
                            desc="Learners can specify their education level and complexity needs to find the perfect match."
                        />
                        <FeatureCard
                            icon={<FaComments size={40} />}
                            title="Feedback System"
                            desc="Transparent reviews and ratings help maintain high-quality standards for both experts and learners."
                        />
                        <FeatureCard
                            icon={<FaShieldAlt size={40} />}
                            title="Secure & Verified"
                            desc="Experts are verified via identity proof, ensuring a safe and professional environment."
                        />

                    </div>
                </div>
            </section>

            {/* Process Flow */}
            <section style={{ padding: '5rem 1rem', backgroundColor: 'var(--bg-color)' }}>
                <div className="container">
                    <h2 style={{ textAlign: 'center', fontSize: '2.5rem', marginBottom: '3rem' }}>How It Works</h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '900px', margin: '0 auto' }}>

                        <ProcessStep
                            number="1"
                            title="Sign Up & Choose Role"
                            desc="Join as a Learner to seek help or apply as an Expert to share your knowledge. Experts undergo an approval process."
                        />
                        <ProcessStep
                            number="2"
                            title="Find Your Expert"
                            desc="Browse our diverse list of professionals. Filter by expertise, complexity level, and availability."
                        />
                        <ProcessStep
                            number="3"
                            title="Book a Session"
                            desc="Select a convenient time slot, describe your topic, and confirm the booking."
                        />
                        <ProcessStep
                            number="4"
                            title="Connect & Learn"
                            desc="Join the video room at the scheduled time. Discuss, share files, and clear your doubts."
                        />

                    </div>
                </div>
            </section>

            {/* Benefits */}
            <section style={{ padding: '5rem 1rem', background: 'linear-gradient(45deg, #1e1b4b, #312e81)', color: 'white', textAlign: 'center' }}>
                <div className="container">
                    <h2 style={{ fontSize: '2.5rem', marginBottom: '2rem' }}>Why Choose Us?</h2>
                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '3rem' }}>
                        <div style={{ maxWidth: '300px' }}>
                            <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--secondary-color)' }}>For Learners</h3>
                            <ul style={{ listStyle: 'none', textAlign: 'left' }}>
                                <li style={{ marginBottom: '0.5rem' }}>✓ Access to global experts</li>
                                <li style={{ marginBottom: '0.5rem' }}>✓ Personalized 1-on-1 attention</li>
                                <li style={{ marginBottom: '0.5rem' }}>✓ Flexible learning Pace</li>
                            </ul>
                        </div>
                        <div style={{ maxWidth: '300px' }}>
                            <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--secondary-color)' }}>For Experts</h3>
                            <ul style={{ listStyle: 'none', textAlign: 'left' }}>
                                <li style={{ marginBottom: '0.5rem' }}>✓ Monetize your knowledge</li>
                                <li style={{ marginBottom: '0.5rem' }}>✓ Flexible working hours</li>
                                <li style={{ marginBottom: '0.5rem' }}>✓ Build your professional reputation</li>
                            </ul>
                        </div>
                    </div>
                    <div style={{ marginTop: '3rem' }}>
                        <Link to="/signup" className="btn btn-primary" style={{ padding: '1rem 2.5rem', fontSize: '1.1rem' }}>Get Started Today</Link>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer style={{ padding: '2rem', backgroundColor: '#0f172a', color: '#94a3b8', textAlign: 'center' }}>
                <p>&copy; 2025 ConsulTech System. All rights reserved.</p>
            </footer>
        </>
    );
};

const FeatureCard = ({ icon, title, desc }) => (
    <div style={{
        padding: '2rem',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--border-color)',
        transition: 'transform 0.2s',
        cursor: 'default'
    }}
        onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
        onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
    >
        <div style={{ color: 'var(--primary-color)', marginBottom: '1rem' }}>{icon}</div>
        <h3 style={{ marginBottom: '1rem' }}>{title}</h3>
        <p style={{ color: 'var(--text-muted)' }}>{desc}</p>
    </div>
);

const ProcessStep = ({ number, title, desc }) => (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1.5rem' }}>
        <div style={{
            backgroundColor: 'var(--primary-color)',
            color: 'white',
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold',
            flexShrink: 0
        }}>
            {number}
        </div>
        <div>
            <h3 style={{ marginBottom: '0.5rem' }}>{title}</h3>
            <p style={{ color: 'var(--text-muted)' }}>{desc}</p>
        </div>
    </div>
);

export default Home;
