import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../supabase';
import LoadingSpinner from '../components/common/LoadingSpinner';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check active session
        supabase.auth.getSession().then(({ data: { session } }) => {
            setUser(session?.user ?? null);
            setLoading(false);
        });

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
            setLoading(false);
        });

        return () => subscription.unsubscribe();
    }, []);

    const login = async (email, password) => {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });
        if (error) throw error;

        // Auto-Fix: Ensure profile exists on Login (Backfill for existing users)
        if (data.user) {
            const { error: checkError } = await supabase.from('profiles').select('id').eq('id', data.user.id).single();

            // If profile missing (or error), attempt to create it
            if (checkError) {
                console.log("Profile missing, creating...", checkError);
                await supabase.from('profiles').upsert([{
                    id: data.user.id,
                    email: email,
                    name: data.user.user_metadata?.name || email.split('@')[0],
                    role: data.user.user_metadata?.role || 'learner',
                    education_level: data.user.user_metadata?.educationLevel,
                    complexity: data.user.user_metadata?.complexity,
                    expertise: data.user.user_metadata?.expertise,
                    status: (data.user.user_metadata?.role === 'admin') ? 'active' : (data.user.user_metadata?.status || 'active')
                }]);
            }
        }

        return data;
    };

    const loginWithGoogle = async () => {
        const { data, error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: `${window.location.origin}/dashboard`
            }
        });
        if (error) throw error;
        return data;
    };

    const logout = async () => {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
    };

    const signup = async (email, password, additionalData) => {
        // We store role and other info in 'user_metadata' for easy access
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: additionalData // { role: 'expert', name: 'John', ... }
            }
        });

        if (error) throw error;

        // Sync to 'profiles' table 
        if (data.user) {
            // Use upsert to prevent errors if Trigger already created the row
            const { error: profileError } = await supabase.from('profiles').upsert([{
                id: data.user.id,
                email: email,
                ...additionalData
            }]);

            if (profileError) console.error('Profile sync warning:', profileError);
        }

        return data.user;
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, signup, loginWithGoogle, loading }}>
            {loading ? <LoadingSpinner fullScreen /> : children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
