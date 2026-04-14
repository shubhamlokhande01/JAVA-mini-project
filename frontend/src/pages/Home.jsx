import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Film, Clock, Tag } from 'lucide-react';

const Home = () => {
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        axios.get('http://localhost:8080/api/movies')
            .then(res => {
                setMovies(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error("Failed to fetch movies", err);
                setLoading(false);
            });
    }, []);

    if (loading) return <div className="loading">Loading Movies...</div>;

    return (
        <div className="home-container">
            <header style={{padding: '4rem 4rem 2rem 4rem', textAlign: 'center'}}>
                <h1 style={{fontSize: '3.5rem', marginBottom: '1rem'}}>Featured Movies</h1>
                <p style={{color: 'var(--text-secondary)'}}>Select a movie to book your premium experience</p>
            </header>

            <div className="movie-grid">
                {movies.map(movie => (
                    <div key={movie.id} className="movie-card glass-card" onClick={() => navigate(`/booking/${movie.id}`)}>
                        <div style={{height: '400px', background: '#1a1a2e', borderRadius: '15px 15px 0 0', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                            <Film size={80} color="rgba(229,57,53,0.3)" />
                        </div>
                        <div style={{padding: '20px'}}>
                            <h3 style={{fontSize: '1.4rem', marginBottom: '12px'}}>{movie.name}</h3>
                            <div style={{display: 'flex', gap: '15px', color: 'var(--text-secondary)', fontSize: '0.9rem'}}>
                                <span><Tag size={14} style={{verticalAlign: 'middle', marginRight: '4px'}}/> {movie.genre}</span>
                                <span><Clock size={14} style={{verticalAlign: 'middle', marginRight: '4px'}}/> {movie.duration}</span>
                            </div>
                            <div style={{marginTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                                <span style={{fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--gold)'}}>₹{movie.price}</span>
                                <button className="btn-primary">Book Now</button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Home;
