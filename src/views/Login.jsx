import { useRef, useState, useEffect } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useStateContext } from "../contexts/ContextProvider";
import { toast } from 'react-toastify';
import { FaEye, FaEyeSlash } from "react-icons/fa";
import ReCAPTCHA from "react-google-recaptcha";

export default function Login() {
  const emailRef = useRef();
  const passwordRef = useRef();
  const recaptchaRef = useRef();
  
  const [searchParams] = useSearchParams(); 
  const { setToken, setUser } = useStateContext();
  const navigate = useNavigate();
  
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // AUTO LOGIN LOGIC (Galing sa Email Verification Link)
    const tokenFromUrl = searchParams.get('token');
    const verified = searchParams.get('verified');

    if (tokenFromUrl && verified === '1') {
        setToken(tokenFromUrl); // I-save ang token
        toast.success("Email verified! Auto-logging in...");
        
        // Fetch User Data para kumpleto
        api.get('/user')
           .then(({ data }) => {
               setUser(data);
               navigate('/'); // Redirect sa Dashboard
           });
    } 
    else if (verified === '1') {
        toast.success("Email verified successfully! You can now login.");
    }
  }, []);

  const onSubmit = (ev) => {
    ev.preventDefault();
    
    const recaptchaToken = recaptchaRef.current.getValue();
    if (!recaptchaToken) {
        toast.error("Please complete the ReCAPTCHA verification.");
        return;
    }

    setLoading(true);

    const payload = {
      email: emailRef.current.value,
      password: passwordRef.current.value,
      recaptcha_token: recaptchaToken
    };

    const toastId = toast.loading("Logging in...");

    api.post('/login', payload)
      .then(({ data }) => {
        toast.update(toastId, { render: "Welcome back!", type: "success", isLoading: false, autoClose: 3000 });
        setUser(data.data);
        setToken(data.access_token);
        setLoading(false);
      })
      .catch(err => {
        const response = err.response;
        let errorMsg = "Something went wrong.";
        
        if (response) {
            if (response.status === 403) {
                // UNVERIFIED ACCOUNT LOGIC
                errorMsg = "Your email is not verified yet.";
                toast.update(toastId, { render: errorMsg, type: "warning", isLoading: false, autoClose: 5000 });
                
                // Redirect to Verify Email page passing the email
                setTimeout(() => {
                    navigate('/verify-email', { 
                        state: { email: emailRef.current.value } 
                    });
                }, 2000);
                
                setLoading(false);
                return; // Stop execution
            } 
            else if (response.status === 422 || response.status === 401) {
                errorMsg = response.data.message;
            }
        } else {
            errorMsg = "Network Error. Please check your connection.";
        }
        
        toast.update(toastId, { render: errorMsg, type: "error", isLoading: false, autoClose: 5000 });
        setLoading(false);
        recaptchaRef.current.reset();
      });
  }

  return (
    <div className="w-100" style={{ maxWidth: '450px', margin: '0 auto' }}>
      <h2 className="mb-1">Welcome to TaskFlow</h2>
      <p className="text-muted mb-4">Start managing your tasks effectively</p>

      <form onSubmit={onSubmit}>
        <fieldset disabled={loading}>
            <div className="mb-3">
            <label className="form-label text-muted">Email</label>
            <input ref={emailRef} type="email" className="form-control" placeholder="name@example.com" required />
            </div>
            
            <div className="mb-3">
                <div className="d-flex justify-content-between">
                    <label className="form-label text-muted">Password</label>
                    <Link to="/forgot-password" style={{ fontSize: '0.9rem' }}>Forgot Password?</Link>
                </div>
                
                <div className="password-wrapper">
                    <input 
                        ref={passwordRef} 
                        type={showPassword ? "text" : "password"} 
                        className="form-control" 
                        placeholder="••••••••••" 
                        required 
                    />
                    <span className="password-toggle-icon" onClick={() => setShowPassword(!showPassword)}>
                        {showPassword ? <FaEyeSlash /> : <FaEye />}
                    </span>
                </div>
            </div>

            <div className="mb-3 form-check">
                <input type="checkbox" className="form-check-input" id="remember" />
                <label className="form-check-label text-muted" htmlFor="remember">Remember this Device</label>
            </div>

            <div className="mb-3 d-flex justify-content-center">
                <ReCAPTCHA
                    ref={recaptchaRef}
                    sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}
                />
            </div>

            <button type="submit" className="btn btn-success-custom w-100 mb-3" disabled={loading}>
                SIGN IN
            </button>

            <div className="text-center mt-4">
                <span className="text-muted">New to TaskFlow? </span> 
                <Link to="/signup" className="fw-bold">Sign up here</Link>
            </div>
        </fieldset>
      </form>
    </div>
  )
}