import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import { Download, CheckCircle, Home } from 'lucide-react';

const TicketView = () => {
    const { state } = useLocation();
    const navigate = useNavigate();
    const { movie, selectedSeats, ticketId, paymentMethod, userName } = state || {};

    if (!state) {
        return <div className="glass-card" style={{padding: '2rem', textAlign: 'center'}}>No ticket data found.</div>;
    }

    const downloadPDF = () => {
        const doc = new jsPDF();
        doc.setFontSize(22);
        doc.text("CINEBOOK TICKET", 20, 20);
        doc.setFontSize(14);
        doc.text(`Ticket ID: ${ticketId}`, 20, 40);
        doc.text(`Movie: ${movie.name}`, 20, 50);
        doc.text(`Customer: ${userName}`, 20, 60);
        doc.text(`Seats: ${selectedSeats.join(', ')}`, 20, 70);
        doc.text(`Show Time: Today, 7:00 PM`, 20, 80);
        doc.text(`Status: PAID`, 20, 90);
        doc.save(`Ticket_${ticketId}.pdf`);
    };

    return (
        <div style={{display: 'flex', justifyContent: 'center', padding: '2rem'}}>
            <div className="glass-card" style={{maxWidth: '500px', width: '100%', padding: '3rem', textAlign: 'center'}}>
                <CheckCircle size={64} color="var(--accent)" style={{marginBottom: '1rem'}} />
                <h2 style={{marginBottom: '0.5rem'}}>Booking Confirmed!</h2>
                <p style={{color: '#aaa', marginBottom: '2rem'}}>Your payment was successful and your seats are reserved.</p>

                <div style={{
                    background: 'rgba(255,255,255,0.05)', 
                    borderRadius: '12px', 
                    padding: '2rem', 
                    textAlign: 'left',
                    marginBottom: '2rem',
                    border: '1px dashed rgba(255,255,255,0.2)'
                }}>
                    <h3 style={{color: 'var(--accent)', marginBottom: '1rem'}}>{movie.name}</h3>
                    <div style={{marginBottom: '0.5rem'}}><strong>Customer:</strong> {userName}</div>
                    <div style={{marginBottom: '0.5rem'}}><strong>Ticket ID:</strong> {ticketId}</div>
                    <div style={{marginBottom: '0.5rem'}}><strong>Seats:</strong> {selectedSeats.join(', ')}</div>
                    <div style={{marginBottom: '0.5rem'}}><strong>Time:</strong> Today, 7:00 PM</div>
                    <div><strong>Paid via:</strong> {paymentMethod?.toUpperCase() || 'CARD'}</div>
                </div>

                <div style={{display: 'flex', gap: '1rem', justifyContent: 'center'}}>
                    <button onClick={downloadPDF} className="login-btn" style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                        <Download size={18} /> Download PDF
                    </button>
                    <button onClick={() => navigate('/')} className="login-btn" style={{background: 'transparent', border: '1px solid var(--accent)', display: 'flex', alignItems: 'center', gap: '8px'}}>
                        <Home size={18} /> Home
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TicketView;
