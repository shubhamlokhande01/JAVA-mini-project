import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { TrendingUp, Users, Armchair, IndianRupee } from 'lucide-react';

const Admin = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axios.get('http://localhost:8080/api/admin/dashboard')
            .then(res => {
                setStats(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error("Failed to fetch admin stats", err);
                setLoading(false);
            });
    }, []);

    if (loading) return <div className="loading">Loading Admin Dashboard...</div>;

    const StatCard = ({ icon: Icon, title, value, color }) => (
        <div className="glass-card" style={{padding: '2rem', display: 'flex', alignItems: 'center', gap: '20px'}}>
            <div style={{background: `${color}20`, padding: '15px', borderRadius: '15px'}}>
                <Icon size={30} color={color} />
            </div>
            <div>
                <p style={{color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '5px'}}>{title}</p>
                <h3 style={{fontSize: '1.8rem'}}>{value}</h3>
            </div>
        </div>
    );

    return (
        <div className="admin-container" style={{padding: '4rem'}}>
            <h1 style={{fontSize: '2.5rem', marginBottom: '3rem'}}>Admin Dashboard</h1>

            <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem', marginBottom: '4rem'}}>
                <StatCard icon={IndianRupee} title="Total Revenue" value={`₹${stats.totalRevenue}`} color="#27ae60" />
                <StatCard icon={Users} title="Total Bookings" value={stats.totalBookings} color="#e53935" />
                <StatCard icon={Armchair} title="Seats Occupied" value={stats.totalSeatsBooked} color="#ffc107" />
                <StatCard icon={TrendingUp} title="Growth" value="+12%" color="#3498db" />
            </div>

            <div className="glass-card" style={{padding: '2rem'}}>
                <h3 style={{marginBottom: '2rem'}}>Recent Operations</h3>
                <table style={{width: '100%', borderCollapse: 'collapse'}}>
                    <thead>
                        <tr style={{textAlign: 'left', color: 'var(--text-secondary)', borderBottom: '1px solid var(--glass)'}}>
                            <th style={{padding: '15px'}}>Operation</th>
                            <th style={{padding: '15px'}}>Category</th>
                            <th style={{padding: '15px'}}>Status</th>
                            <th style={{padding: '15px'}}>Timestamp</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr style={{borderBottom: '1px solid var(--glass)'}}>
                            <td style={{padding: '15px'}}>Added Movie: Interstellar</td>
                            <td style={{padding: '15px'}}>Management</td>
                            <td style={{padding: '15px'}}><span style={{color: '#27ae60'}}>Success</span></td>
                            <td style={{padding: '15px'}}>Just now</td>
                        </tr>
                        <tr>
                            <td style={{padding: '15px'}}>Updated Pricing: Avengers</td>
                            <td style={{padding: '15px'}}>Finance</td>
                            <td style={{padding: '15px'}}><span style={{color: '#27ae60'}}>Success</span></td>
                            <td style={{padding: '15px'}}>2 hours ago</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Admin;
