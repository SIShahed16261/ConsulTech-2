import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../supabase';
import Swal from 'sweetalert2';
import GoogleButton from '../components/common/GoogleButton';

const Signup = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'learner',
        educationLevel: '',
        complexity: 'intermediate',
        expertise: '',
        identityProof: null
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { signup, loginWithGoogle } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value, files } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: files ? files[0] : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        if (formData.role === 'admin' && formData.adminKey !== '12345678') {
            setError('Invalid Admin Key. You are not authorized to be an admin.');
            setLoading(false);
            return;
        }

        try {
            // Prepare metadata
            const additionalData = {
                name: formData.name,
                role: formData.role,
                ...(formData.role === 'learner' && {
                    educationLevel: formData.educationLevel,
                    complexity: formData.complexity,
                    status: 'active'
                }),
                ...(formData.role === 'expert' && {
                    expertise: formData.expertise,
                    status: 'pending'
                }),
                ...(formData.role === 'admin' && {
                    status: 'active'
                })
            };

            // 1. Sign Up (Auth + Metadata)
            const user = await signup(formData.email, formData.password, additionalData);
            // Supabase auto-confirms or sends email depending on settings. 
            // For dev, if email confirmation is off, user is logged in.

            if (user) {
                // 2. Upload Identity Proof if Expert
                if (formData.role === 'expert' && formData.identityProof) {
                    const fileName = `${user.id}_${formData.identityProof.name}`;
                    const { error: uploadError } = await supabase.storage
                        .from('identity_proofs')
                        .upload(fileName, formData.identityProof);

                    if (uploadError) throw uploadError;

                    // Update metadata with file path (or public URL if public bucket)
                    // For simplified flow, we trust the path or get Signed URL later.
                }

                if (formData.role === 'expert') {
                    Swal.fire({
                        title: "Application Submitted",
                        text: "Pending admin approval.",
                        icon: "success",
                        draggable: true
                    });
                    navigate('/expert/dashboard');
                } else {
                    navigate('/dashboard');
                }
            }

        } catch (err) {
            console.error(err);
            setError('Failed to create an account. ' + err.message);
        }

        setLoading(false);
    };

    const handleGoogleSignup = async () => {
        try {
            await loginWithGoogle();
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div style={{
            minHeight: '90vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'var(--bg-color)',
            padding: '2rem 0'
        }}>
            <div style={{
                backgroundColor: 'var(--surface-color)',
                padding: '2.5rem',
                borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow-md)',
                width: '100%',
                maxWidth: '500px'
            }}>
                <h2 style={{ textAlign: 'center', marginBottom: '1.5rem' }}>Create Account</h2>
                {error && <div style={{ color: 'red', textAlign: 'center', marginBottom: '1rem', padding: '0.5rem', backgroundColor: '#fee2e2', borderRadius: '4px' }}>{error}</div>}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

                    {/* Common Fields */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem' }}>Role</label>
                            <select
                                name="role"
                                value={formData.role}
                                onChange={handleChange}
                                style={{ width: '100%', padding: '0.6rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}
                            >
                                <option value="learner">Learner</option>
                                <option value="expert">Expert</option>
                                <option value="admin">Admin</option>
                            </select>
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem' }}>Full Name</label>
                            <input
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                style={{ width: '100%', padding: '0.6rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}
                            />
                        </div>
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem' }}>Email</label>
                        <input
                            name="email"
                            type="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            style={{ width: '100%', padding: '0.6rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem' }}>Password</label>
                        <input
                            name="password"
                            type="password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                            minLength={6}
                            style={{ width: '100%', padding: '0.6rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}
                        />
                    </div>

                    {/* Learner Specifics */}
                    {formData.role === 'learner' && (
                        <>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem' }}>Education Level</label>
                                <select
                                    name="educationLevel"
                                    value={formData.educationLevel}
                                    onChange={handleChange}
                                    required
                                    style={{ width: '100%', padding: '0.6rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}
                                >
                                    <option value="">Select Level</option>
                                    <option value="highschool">High School</option>
                                    <option value="undergrad">Undergraduate</option>
                                    <option value="postgrad">Postgraduate</option>
                                    <option value="self">Self Learner</option>
                                </select>
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem' }}>Complexity Level</label>
                                <select
                                    name="complexity"
                                    value={formData.complexity}
                                    onChange={handleChange}
                                    style={{ width: '100%', padding: '0.6rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}
                                >
                                    <option value="beginner">Beginner</option>
                                    <option value="intermediate">Intermediate</option>
                                    <option value="advanced">Advanced</option>
                                </select>
                            </div>
                        </>
                    )}

                    {/* Expert Specifics */}
                    {formData.role === 'expert' && (
                        <>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem' }}>Area of Expertise</label>
                                <input
                                    name="expertise"
                                    placeholder="e.g. Mathematics, Computer Science"
                                    value={formData.expertise}
                                    onChange={handleChange}
                                    required
                                    style={{ width: '100%', padding: '0.6rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem' }}>Proof of Identity (Document)</label>
                                <input
                                    name="identityProof"
                                    type="file"
                                    onChange={handleChange}
                                    required
                                    style={{ width: '100%', padding: '0.6rem', border: '1px dashed var(--border-color)' }}
                                />
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Upload ID/Certificate (PDF/Image)</span>
                            </div>
                        </>
                    )}

                    {/* Admin Specifics */}
                    {formData.role === 'admin' && (
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem' }}>Admin Secret Key</label>
                            <input
                                name="adminKey"
                                type="password"
                                placeholder="Enter secret key to register as admin"
                                onChange={handleChange}
                                required
                                style={{ width: '100%', padding: '0.6rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}
                            />
                        </div>
                    )}

                    <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem' }} disabled={loading}>
                        {loading ? 'Creating Account (Supabase)...' : 'Sign Up'}
                    </button>

                    <div style={{ display: 'flex', alignItems: 'center', margin: '1.5rem 0' }}>
                        <div style={{ flex: 1, height: '1px', backgroundColor: '#e5e7eb' }}></div>
                        <span style={{ margin: '0 10px', color: '#6b7280', fontSize: '0.85rem' }}>or continue with</span>
                        <div style={{ flex: 1, height: '1px', backgroundColor: '#e5e7eb' }}></div>
                    </div>

                    <GoogleButton onClick={handleGoogleSignup} text="Sign up with Google" />
                </form>

                <p style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                    Already have an account? <Link to="/login" style={{ color: 'var(--primary-color)', fontWeight: 600 }}>Login</Link>
                </p>
            </div>
        </div>
    );
};

export default Signup;
