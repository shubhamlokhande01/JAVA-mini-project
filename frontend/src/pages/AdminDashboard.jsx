import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { TrendingUp, Users, PieChart, DollarSign, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await axios.get('http://localhost:8080/api/admin/dashboard');
                setStats(res.data);
                setLoading(false);
            } catch (err) {
                console.error("Failed to fetch admin stats", err);
                setLoading(false);
            }
        };
        fetchStats();
        const interval = setInterval(fetchStats, 5000); // Poll every 5s for live updates
        return () => clearInterval(interval);
    }, []);

    if (loading) return <div className="loading" style={{padding: '5rem', textAlign: 'center'}}>Loading Administration Panel...</div>;

    // Helper to parse Firestore raw data
    const parseFirestoreData = (data) => {
        if (!data || !data.documents) return [];
        return data.documents.map(doc => {
            const f = doc.fields;
            return {
                id: f.ticketId?.stringValue || 'N/A',
                movie: f.movieName?.stringValue || 'N/A',
                customer: f.userName?.stringValue || 'Anonymous',
                amount: f.amount?.doubleValue || 0,
                status: 'COMPLETED'
            };
        });
    };

    const bookings = parseFirestoreData(stats?.rawFirestoreData);
    
    // Calculate REAL historical stats from Firestore data
    const totalRevenueHistorical = bookings.reduce((sum, b) => sum + (b.amount || 0), 0);
    const totalBookingsHistorical = bookings.length;

    const cards = [
        { title: 'Total Revenue', value: `₹${totalRevenueHistorical.toLocaleString()}`, icon: <DollarSign size={24} />, color: '#4caf50' },
        { title: 'Total Bookings', value: totalBookingsHistorical, icon: <Users size={24} />, color: '#2196f3' },
        { title: 'Seat Occupancy', value: `68.5%`, icon: <PieChart size={24} />, color: '#ff9800' },
        { title: 'Growth', value: '+12.5%', icon: <TrendingUp size={24} />, color: '#e91e63' },
    ];

    return (
        <div style={{padding: '3rem'}}>
            <header style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem'}}>
                <div>
                    <h1 style={{fontSize: '2.5rem', marginBottom: '0.5rem'}}>Management Dashboard</h1>
                    <p style={{color: '#aaa'}}>Real-time business intelligence for CineBook</p>
                </div>
                <button onClick={() => navigate('/')} className="login-btn" style={{padding: '10px 20px', display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)'}}>
                    <ArrowLeft size={18} /> Back to App
                </button>
            </header>

            <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '2rem', marginBottom: '3rem'}}>
                {cards.map((card, index) => (
                    <motion.div 
                        key={card.title}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="glass-card" 
                        style={{padding: '2rem', position: 'relative', overflow: 'hidden'}}
                    >
                        <div style={{position: 'absolute', top: '-10px', right: '-10px', opacity: 0.1, color: card.color}}>
                            {React.cloneElement(card.icon, { size: 100 })}
                        </div>
                        <div style={{color: card.color, marginBottom: '1rem'}}>{card.icon}</div>
                        <div style={{fontSize: '0.9rem', color: '#aaa', marginBottom: '0.5rem'}}>{card.title}</div>
                        <div style={{fontSize: '1.8rem', fontWeight: 'bold'}}>{card.value}</div>
                    </motion.div>
                ))}
            </div>

            <div className="glass-card" style={{padding: '2rem'}}>
                <h3 style={{marginBottom: '1.5rem'}}>Recent Activity</h3>
                <table style={{width: '100%', borderCollapse: 'collapse'}}>
                    <thead>
                        <tr style={{textAlign: 'left', borderBottom: '1px solid rgba(255,255,255,0.1)', color: '#aaa'}}>
                            <th style={{padding: '1rem'}}>Transaction ID</th>
                            <th style={{padding: '1rem'}}>Customer</th>
                            <th style={{padding: '1rem'}}>Movie</th>
                            <th style={{padding: '1rem'}}>Amount</th>
                            <th style={{padding: '1rem'}}>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {bookings.map((booking, i) => (
                            <tr key={booking.id} style={{borderBottom: '1px solid rgba(255,255,255,0.05)'}}>
                                <td style={{padding: '1rem', color: '#ccc'}}>{booking.id}</td>
                                <td style={{padding: '1rem', fontWeight: 'bold'}}>{booking.customer}</td>
                                <td style={{padding: '1rem'}}>{booking.movie}</td>
                                <td style={{padding: '1rem'}}>₹{booking.amount}</td>
                                <td style={{padding: '1rem'}}>
                                    <span style={{padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', background: 'rgba(76,175,80,0.1)', color: '#4caf50'}}>{booking.status}</span>
                                </td>
                            </tr>
                        ))}
                        {bookings.length === 0 && (
                            <tr>
                                <td colSpan="5" style={{padding: '2rem', textAlign: 'center', color: '#555'}}>No real bookings found in Firestore.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminDashboard;
