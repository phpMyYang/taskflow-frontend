import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { toast } from 'react-toastify';
import { FaEye, FaEyeSlash } from "react-icons/fa";
import ReCAPTCHA from "react-google-recaptcha";

// Import Modals
import TermsModal from "../components/TermsModal";
import PrivacyModal from "../components/PrivacyModal";

export default function Signup() {
  const nameRef = useRef();
  const emailRef = useRef();
  const passwordRef = useRef();
  const passwordConfirmationRef = useRef();
  const recaptchaRef = useRef();
  
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  
  // Modal States
  const [showTerms, setShowTerms] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);

  const onSubmit = (ev) => {
    ev.preventDefault();
    
    const recaptchaToken = recaptchaRef.current.getValue();
    if (!recaptchaToken) {
        toast.error("Please complete the ReCAPTCHA verification.");
        return;
    }

    setLoading(true);

    const payload = {
      name: nameRef.current.value,
      email: emailRef.current.value,
      password: passwordRef.current.value,
      password_confirmation: passwordConfirmationRef.current.value,
      recaptcha_token: recaptchaToken 
    };

    const toastId = toast.loading("Creating account...");

    api.post('/register', payload)
      .then(({ data }) => {
        toast.update(toastId, { 
            render: "Account created! Redirecting to verification...", 
            type: "success", 
            isLoading: false, 
            autoClose: 3000 
        });
        
        navigate('/verify-email', { 
            state: { email: emailRef.current.value } 
        });
        setLoading(false);
      })
      .catch(err => {
        const response = err.response;
        let errorMsg = "Failed to create account.";

        if (response && response.status === 422) {
          const errors = response.data.errors;
          if (errors.recaptcha_token) {
             errorMsg = errors.recaptcha_token[0];
          } else {
             errorMsg = Object.values(errors)[0][0];
          }
        }
        
        toast.update(toastId, { render: errorMsg, type: "error", isLoading: false, autoClose: 5000 });
        setLoading(false);
        recaptchaRef.current.reset(); 
      });
  };

  return (
    <div className="w-100" style={{ maxWidth: '450px', margin: '0 auto' }}>
      
      {/* MODAL COMPONENTS */}
      <TermsModal show={showTerms} onClose={() => setShowTerms(false)} />
      <PrivacyModal show={showPrivacy} onClose={() => setShowPrivacy(false)} />

      <h2 className="mb-1">Create Account</h2>
      <p className="text-muted mb-4">Get started with your free account</p>

      <form onSubmit={onSubmit}>
        <fieldset disabled={loading}>
            <div className="mb-3">
                <label className="form-label text-muted">Full Name</label>
                <input ref={nameRef} type="text" className="form-control" placeholder="John Doe" required />
            </div>

            <div className="mb-3">
                <label className="form-label text-muted">Email address</label>
                <input ref={emailRef} type="email" className="form-control" placeholder="name@example.com" required />
            </div>

            <div className="row">
                <div className="col-md-6 mb-3">
                    <label className="form-label text-muted">Password</label>
                    <div className="password-wrapper">
                        <input 
                            ref={passwordRef} 
                            type={showPass ? "text" : "password"} 
                            className="form-control" 
                            placeholder="8+ chars" 
                            required 
                        />
                        <span className="password-toggle-icon" onClick={() => setShowPass(!showPass)}>
                            {showPass ? <FaEyeSlash /> : <FaEye />}
                        </span>
                    </div>
                </div>
                <div className="col-md-6 mb-3">
                    <label className="form-label text-muted">Confirm</label>
                    <div className="password-wrapper">
                        <input 
                            ref={passwordConfirmationRef} 
                            type={showConfirm ? "text" : "password"} 
                            className="form-control" 
                            placeholder="Repeat" 
                            required 
                        />
                        <span className="password-toggle-icon" onClick={() => setShowConfirm(!showConfirm)}>
                            {showConfirm ? <FaEyeSlash /> : <FaEye />}
                        </span>
                    </div>
                </div>
            </div>

            {/* TERMS AND PRIVACY CHECKBOX */}
            <div className="mb-3 form-check">
                <input type="checkbox" className="form-check-input" id="terms" required />
                <label className="form-check-label text-muted small" htmlFor="terms">
                    I accept the 
                    <button 
                        type="button" 
                        className="btn btn-link p-0 ms-1 align-baseline text-decoration-none fw-bold" 
                        style={{ color: 'var(--brand-primary)' }}
                        onClick={() => setShowTerms(true)}
                    >
                        Terms of Service
                    </button> 
                    {' '}and{' '}
                    <button 
                        type="button" 
                        className="btn btn-link p-0 align-baseline text-decoration-none fw-bold" 
                        style={{ color: 'var(--brand-primary)' }}
                        onClick={() => setShowPrivacy(true)}
                    >
                        Privacy Policy
                    </button>
                </label>
            </div>

            {/* ReCAPTCHA */}
            <div className="mb-3 d-flex justify-content-center">
                <ReCAPTCHA
                    ref={recaptchaRef}
                    sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}
                />
            </div>

            <button type="submit" className="btn btn-success-custom w-100 mb-3" disabled={loading}>
                SIGN UP
            </button>

            <div className="text-center mt-4">
                <span className="text-muted">Already have an account? </span> 
                <Link to="/login" className="fw-bold">Sign in here</Link>
            </div>
        </fieldset>
      </form>
    </div>
  );
}