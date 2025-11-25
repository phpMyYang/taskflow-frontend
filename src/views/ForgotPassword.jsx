import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { toast } from 'react-toastify';
import ReCAPTCHA from "react-google-recaptcha";

export default function ForgotPassword() {
  const emailRef = useRef();
  const recaptchaRef = useRef();
  const [loading, setLoading] = useState(false);

  const onSubmit = (ev) => {
    ev.preventDefault();
    
    const recaptchaToken = recaptchaRef.current.getValue();
    if (!recaptchaToken) {
        toast.error("Please complete the ReCAPTCHA verification.");
        return;
    }

    setLoading(true);
    const toastId = toast.loading("Sending reset link...");

    api.post('/forgot-password', { 
        email: emailRef.current.value,
        recaptcha_token: recaptchaToken 
    })
      .then(({ data }) => {
        toast.update(toastId, { 
            render: data.status, 
            type: "success", 
            isLoading: false, 
            autoClose: 5000 
        });
        emailRef.current.value = "";
        setLoading(false);
      })
      .catch(err => {
        const response = err.response;
        let errorMsg = "Email not found or error occurred.";
        
        if (response && response.status === 422) {
           errorMsg = response.data.message;
        }
        
        toast.update(toastId, { 
            render: errorMsg, 
            type: "error", 
            isLoading: false, 
            autoClose: 5000 
        });
        setLoading(false);
        recaptchaRef.current.reset();
      });
  };

  return (
    <div className="w-100" style={{ maxWidth: '450px', margin: '0 auto' }}>
      <h2 className="mb-1">Reset Password</h2>
      <p className="text-muted mb-4">Enter your email to receive instructions</p>

      <form onSubmit={onSubmit}>
        <fieldset disabled={loading}>
            <div className="mb-4">
            <label className="form-label text-muted">Email address</label>
            <input 
                ref={emailRef} 
                type="email" 
                className="form-control" 
                placeholder="name@example.com" 
                required 
            />
            </div>

            <div className="mb-3 d-flex justify-content-center">
                <ReCAPTCHA
                    ref={recaptchaRef}
                    sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}
                />
            </div>

            <button type="submit" className="btn btn-success-custom w-100 mb-4" disabled={loading}>
                SEND RESET LINK
            </button>

            <div className="text-center">
            <span className="text-muted">Remember your password? </span>
            <Link to="/login" className="fw-bold">Back to Login</Link>
            </div>
        </fieldset>
      </form>
    </div>
  );
}