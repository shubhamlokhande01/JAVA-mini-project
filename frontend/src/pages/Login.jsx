import React, { useState } from 'react';
import { auth } from '../firebase';
import { 
    signInWithEmailAndPassword, 
    createUserWithEmailAndPassword, 
    GoogleAuthProvider, 
    signInWithPopup 
} from "firebase/auth";
import { useNavigate } from 'react-router-dom';

const Login = () => {
    const [isSignup, setIsSignup] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            if (isSignup) {
                await createUserWithEmailAndPassword(auth, email, password);
            } else {
                await signInWithEmailAndPassword(auth, email, password);
            }
            navigate('/');
        } catch (err) {
            setError(err.message);
        }
    };

    const handleGoogleSignIn = async () => {
        const provider = new GoogleAuthProvider();
        try {
            await signInWithPopup(auth, provider);
            navigate("/");
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh'}}>
            <div className="glass-card" style={{padding: '3rem', width: '100%', maxWidth: '450px'}}>
                <h2 style={{fontSize: '2rem', marginBottom: '2rem', textAlign: 'center'}}>
                    {isSignup ? 'Create Account' : 'Welcome Back'}
                </h2>
                
                {error && <div style={{background: 'rgba(229,57,53,0.1)', color: 'var(--accent)', padding: '10px', borderRadius: '8px', marginBottom: '20px', fontSize: '0.9rem'}}>
                    {error}
                </div>}

                <form onSubmit={handleSubmit} style={{display: 'flex', flexDirection: 'column', gap: '20px'}}>
                    <div className="form-group">
                        <label style={{display: 'block', marginBottom: '8px', color: 'var(--text-secondary)'}}>Email Address</label>
                        <input 
                            type="email" 
                            style={{width: '100%', padding: '12px', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--glass)', borderRadius: '10px', color: 'white'}}
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label style={{display: 'block', marginBottom: '8px', color: 'var(--text-secondary)'}}>Password</label>
                        <input 
                            type="password" 
                            style={{width: '100%', padding: '12px', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--glass)', borderRadius: '10px', color: 'white'}}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    <button type="submit" className="btn-primary" style={{marginTop: '10px', padding: '14px'}}>
                        {isSignup ? 'Sign Up' : 'Sign In'}
                    </button>
                </form>

                <p style={{marginTop: '2rem', textAlign: 'center', color: 'var(--text-secondary)'}}>
                    {isSignup ? "Already have an account?" : "Don't have an account?"}
                    <span 
                        onClick={() => setIsSignup(!isSignup)} 
                        style={{color: 'var(--accent)', marginLeft: '8px', cursor: 'pointer', fontWeight: 'bold'}}
                    >
                        {isSignup ? 'Sign In' : 'Sign Up'}
                    </span>
                    <button 
                        type="button" 
                        onClick={handleGoogleSignIn} 
                        className="google-btn"
                        style={{
                            marginTop: '1rem',
                            width: '100%',
                            padding: '12px',
                            background: 'white',
                            color: '#444',
                            borderRadius: '8px',
                            border: 'none',
                            fontWeight: '600',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '10px',
                            cursor: 'pointer',
                            transition: 'all 0.3s ease'
                        }}
                    >
                        <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/action/google.svg" width="18" alt="Google" />
                        Sign in with Google
                    </button>
                </p>
            </div>
        </div>
    );
};

export default Login;
