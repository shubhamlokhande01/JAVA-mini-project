import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { auth } from '../firebase';

const Booking = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [movie, setMovie] = useState(null);
    const [bookedSeats, setBookedSeats] = useState({});
    const [selectedSeats, setSelectedSeats] = useState([]);
    const [paymentMethod, setPaymentMethod] = useState('card');
    const [userName, setUserName] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [movieRes, seatsRes] = await Promise.all([
                    axios.get(`http://localhost:8080/api/movies`),
                    axios.get(`http://localhost:8080/api/seats/${id}`)
                ]);
                const foundMovie = movieRes.data.find(m => m.id === id);
                if (!foundMovie) {
                    console.error("Movie not found with ID:", id);
                }
                setMovie(foundMovie);
                setBookedSeats(seatsRes.data);
                setLoading(false);
            } catch (err) {
                console.error("Error fetching data", err);
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

    const toggleSeat = (seatId) => {
        if (bookedSeats[seatId] === 'booked') return;
        if (selectedSeats.includes(seatId)) {
            setSelectedSeats(selectedSeats.filter(s => s !== seatId));
        } else {
            setSelectedSeats([...selectedSeats, seatId]);
        }
    };

    const handleBooking = async () => {
        if (selectedSeats.length === 0) {
            alert("Please select at least one seat.");
            return;
        }

        setIsProcessing(true);
        // Simulate UPI delay
        if (paymentMethod !== 'card') {
            await new Promise(resolve => setTimeout(resolve, 2000));
        }
        setIsProcessing(false);
        setShowConfirm(true); // Trigger confirmation modal
    };

    const finalizeBooking = async () => {
        setIsProcessing(true);
        setShowConfirm(false);
        try {
            const response = await axios.post("http://localhost:8080/api/bookings", {
                movieId: id,
                movieName: movie.name,
                userName: userName || "Anonymous",
                seats: selectedSeats,
                amount: selectedSeats.length * movie.price,
                paymentMethod: paymentMethod
            });

            if (response.data.status === "Success") {
                navigate("/ticket", { state: { 
                    movie, 
                    selectedSeats, 
                    ticketId: response.data.ticketId,
                    userName: userName || "Anonymous"
                }});
            } else {
                alert("Booking failed: " + response.data.message);
            }
        } catch (err) {
            console.error("Booking error:", err);
            alert("An error occurred while processing your booking.");
        } finally {
            setIsProcessing(false);
        }
    };

    if (loading) return <div className="loading" style={{padding: '5rem', textAlign: 'center'}}>Loading Movie Details...</div>;
    if (!movie) return <div className="error" style={{padding: '5rem', textAlign: 'center'}}>Movie not found. Please go back to Home.</div>;

    const renderSeats = () => {
        const seats = [];
        for (let r = 0; r < movie.rows; r++) {
            const rowLabel = String.fromCharCode(65 + r);
            for (let c = 1; c <= movie.cols; c++) {
                const seatId = `${rowLabel}${c}`;
                const isBooked = bookedSeats[seatId] === 'booked';
                const isSelected = selectedSeats.includes(seatId);

                seats.push(
                    <div 
                        key={seatId} 
                        className={`seat ${isBooked ? 'booked' : isSelected ? 'selected' : 'available'}`}
                        onClick={() => toggleSeat(seatId)}
                        title={seatId}
                    ></div>
                );
            }
        }
        return seats;
    };

    return (
        <div className="booking-page" style={{padding: '4rem'}}>
            <div style={{display: 'flex', gap: '4rem'}}>
                {/* Left: Seat Map */}
                <div style={{flex: 2}} className="glass-card">
                    <div style={{padding: '40px'}}>
                        <div className="screen"></div>
                        <p style={{textAlign: 'center', color: 'var(--text-secondary)', marginBottom: '40px', fontSize: '0.8rem', letterSpacing: '4px'}}>SCREEN THIS WAY</p>
                        
                        <div style={{
                            display: 'grid', 
                            gridTemplateColumns: `repeat(${movie.cols}, 35px)`, 
                            gap: '12px', 
                            justifyContent: 'center'
                        }}>
                            {renderSeats()}
                        </div>

                        <div style={{display: 'flex', justifyContent: 'center', gap: '30px', marginTop: '50px'}}>
                            <div style={{display: 'flex', alignItems: 'center', gap: '10px'}}><div className="seat available" style={{cursor: 'default'}}></div> <span>Available</span></div>
                            <div style={{display: 'flex', alignItems: 'center', gap: '10px'}}><div className="seat selected" style={{cursor: 'default'}}></div> <span>Selected</span></div>
                            <div style={{display: 'flex', alignItems: 'center', gap: '10px'}}><div className="seat booked" style={{cursor: 'default'}}></div> <span>Booked</span></div>
                        </div>
                    </div>
                </div>

                {/* Right: Booking Info */}
                <div className="glass-card" style={{padding: '2rem', flex: 1}}>
                    <h2 style={{fontSize: '2rem', marginBottom: '1.5rem'}}>{movie.name}</h2>
                    
                    <div style={{marginBottom: '2rem'}}>
                        <h3 style={{marginBottom: '1rem', color: '#ccc'}}>Enter Your Name</h3>
                        <input 
                            type="text" 
                            placeholder="e.g. John Doe"
                            value={userName}
                            onChange={(e) => setUserName(e.target.value)}
                            style={{
                                width: '100%', 
                                padding: '16px', 
                                background: 'rgba(255,255,255,0.05)', 
                                border: '1px solid rgba(255,255,255,0.1)', 
                                borderRadius: '12px',
                                color: 'white',
                                fontSize: '1rem',
                                marginBottom: '1.5rem',
                                outline: 'none'
                            }}
                        />

                        <h3 style={{marginBottom: '1rem', color: '#ccc'}}>Select Payment Method</h3>
                        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem'}}>
                            <div 
                                onClick={() => setPaymentMethod('card')}
                                style={{
                                    padding: '1rem', 
                                    borderRadius: '12px', 
                                    background: paymentMethod === 'card' ? 'var(--accent)' : 'rgba(255,255,255,0.05)',
                                    textAlign: 'center',
                                    cursor: 'pointer',
                                    border: '1px solid rgba(255,255,255,0.1)'
                                }}
                            >
                                Card
                            </div>
                            <div 
                                onClick={() => setPaymentMethod('gpay')}
                                style={{
                                    padding: '1rem', 
                                    borderRadius: '12px', 
                                    background: paymentMethod === 'gpay' ? '#34a853' : 'rgba(255,255,255,0.05)',
                                    textAlign: 'center',
                                    cursor: 'pointer',
                                    border: '1px solid rgba(255,255,255,0.1)'
                                }}
                            >
                                GPay
                            </div>
                            <div 
                                onClick={() => setPaymentMethod('phonepe')}
                                style={{
                                    padding: '1rem', 
                                    borderRadius: '12px', 
                                    background: paymentMethod === 'phonepe' ? '#6739b7' : 'rgba(255,255,255,0.05)',
                                    textAlign: 'center',
                                    cursor: 'pointer',
                                    border: '1px solid rgba(255,255,255,0.1)'
                                }}
                            >
                                PhonePe
                            </div>
                        </div>
                    </div>

                    <div style={{marginBottom: '1rem'}}>
                        <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem'}}>
                            <span>Selected Seats:</span>
                            <span style={{color: 'var(--accent)'}}>{selectedSeats.join(', ') || 'None'}</span>
                        </div>
                        <div style={{display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem', fontWeight: 'bold'}}>
                            <span>Total Price:</span>
                            <span style={{color: 'var(--accent)'}}>₹{selectedSeats.length * movie.price}</span>
                        </div>
                    </div>
                    
                    <button 
                        className="login-btn" 
                        style={{marginTop: '1rem', opacity: isProcessing ? 0.7 : 1, width: '100%', padding: '16px'}} 
                        onClick={handleBooking}
                        disabled={isProcessing || selectedSeats.length === 0}
                    >
                        {isProcessing ? "Processing..." : `Book Tickets - ₹${selectedSeats.length * movie.price}`}
                    </button>
                </div>
            </div>

            {/* Payment Confirmation Modal */}
            {showConfirm && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', 
                    background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
                }}>
                    <div className="glass-card" style={{padding: '3rem', textAlign: 'center', maxWidth: '450px'}}>
                        <div style={{fontSize: '3rem', marginBottom: '1rem'}}>💳</div>
                        <h2 style={{marginBottom: '1rem'}}>Complete Payment</h2>
                        <p style={{color: '#ccc', marginBottom: '2rem'}}>
                            Please complete the payment in your {paymentMethod.toUpperCase()} app. 
                            Have you finished the transaction?
                        </p>
                        <div style={{display: 'flex', gap: '1rem'}}>
                            <button 
                                onClick={finalizeBooking}
                                className="login-btn" 
                                style={{flex: 1, padding: '12px'}}
                            >
                                Yes, I've Paid
                            </button>
                            <button 
                                onClick={() => setShowConfirm(false)}
                                className="login-btn" 
                                style={{flex: 1, padding: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)'}}
                            >
                                Not Yet
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Booking;
