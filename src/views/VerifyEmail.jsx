import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import api from "../api/axios";
import { toast } from 'react-toastify';

export default function VerifyEmail() {
  const location = useLocation();
  // Kunin ang email galing sa Signup redirect
  const [email, setEmail] = useState(location.state?.email || ""); 
  const [loading, setLoading] = useState(false);

  const onResend = (ev) => {
    ev.preventDefault();
    setLoading(true); // Disable button
    
    // 1. Start Loading Toast
    const toastId = toast.loading("Sending verification email...");
    
    api.post('/email/resend', { email })
      .then(({ data }) => {
        // 2. Success Toast
        toast.update(toastId, { 
            render: data.message, 
            type: "success", 
            isLoading: false, 
            autoClose: 5000 
        });
        setLoading(false); // Enable button
      })
      .catch(err => {
        let errorMsg = "Something went wrong. Please try again.";
        const response = err.response;
        
        if (response && response.data) {
            errorMsg = response.data.message;
        }
        
        // 3. Error Toast
        toast.update(toastId, { 
            render: errorMsg, 
            type: "error", 
            isLoading: false, 
            autoClose: 5000 
        });
        setLoading(false); // Enable button
      });
  };

  return (
    <div className="w-100 text-center" style={{ maxWidth: '500px', margin: '0 auto' }}>
      <h2 className="mb-2">Verify Your Email</h2>
      <p className="text-muted mb-4">
        Thanks for signing up! We've sent a verification link to your email address.
      </p>
      
      <div className="p-4 bg-white rounded shadow-sm border mb-4 text-start">
        <label className="form-label text-muted small text-uppercase fw-bold">Verification sent to:</label>
        <input 
            type="email" 
            className="form-control fw-bold text-dark bg-light" 
            value={email} 
            onChange={e => setEmail(e.target.value)}
            placeholder="Enter your email"
        />
        <small className="text-muted mt-2 d-block">
            Please check your inbox (and spam folder) and click the link to activate your account.
        </small>
      </div>

      <button 
        onClick={onResend} 
        className="btn btn-success-custom w-100 mb-4"
        disabled={loading} 
      >
        Resend Verification Email
      </button>

      <div className="d-flex justify-content-center gap-2">
        <Link to="/login" className="text-decoration-none text-muted hover-green">
            &larr; Back to Login
        </Link>
      </div>
    </div>
  );
}