import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Film } from 'lucide-react';
import { auth } from '../firebase';

const Navbar = () => {
    const navigate = useNavigate();
    
    return (
        <nav style={{
            padding: '1.5rem 4rem', 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            background: 'rgba(10, 10, 20, 0.8)',
            backdropFilter: 'blur(10px)',
            borderBottom: '1px solid rgba(255,255,255,0.05)',
            position: 'sticky',
            top: 0,
            zIndex: 1000
        }}>
            <div 
                onClick={() => navigate('/')} 
                style={{display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer'}}
            >
                <div style={{background: 'var(--accent)', padding: '8px', borderRadius: '10px'}}>
                    <Film color="white" size={24} />
                </div>
                <h1 style={{fontSize: '1.5rem', fontWeight: '800', letterSpacing: '-1px'}}>CINE<span style={{color: 'var(--accent)'}}>BOOK</span></h1>
            </div>

            <div style={{display: 'flex', gap: '1rem', alignItems: 'center'}}>
                <button 
                    onClick={() => navigate('/admin')} 
                    className="login-btn" 
                    style={{
                        background: 'rgba(255,193,7,0.1)', 
                        color: 'var(--gold)', 
                        border: '1px solid var(--gold)',
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '8px',
                        padding: '8px 16px',
                        fontSize: '0.9rem'
                    }}
                >
                    <Shield size={16} /> Admin Portal
                </button>
            </div>
        </nav>
    );
};

export default Navbar;
