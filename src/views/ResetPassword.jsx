import { useEffect, useState } from "react";
import { useSearchParams, useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import { toast } from 'react-toastify';
import { FaEye, FaEyeSlash } from "react-icons/fa";

export default function ResetPassword() {
  const { token } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  
  // UI States
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    setEmail(searchParams.get("email") || "");
  }, []);

  const onSubmit = (ev) => {
    ev.preventDefault();
    setLoading(true);
    const toastId = toast.loading("Resetting password...");

    api.post('/reset-password', {
      email,
      password,
      password_confirmation: passwordConfirmation,
      token
    })
    .then(({ data }) => {
      toast.update(toastId, { 
          render: data.status + " Redirecting...", 
          type: "success", 
          isLoading: false, 
          autoClose: 3000 
      });

      setTimeout(() => {
        navigate('/login');
      }, 3000);
    })
    .catch(err => {
       let errorMsg = "Failed to reset password. Token might be expired.";
       const response = err.response;
       if (response && response.data && response.data.email) {
           errorMsg = response.data.email;
       }
       toast.update(toastId, { render: errorMsg, type: "error", isLoading: false, autoClose: 5000 });
       setLoading(false);
    });
  };

  return (
    <div className="w-100" style={{ maxWidth: '450px', margin: '0 auto' }}>
      <h2 className="mb-1">Create New Password</h2>
      <p className="text-muted mb-4">Please enter your new secure password</p>

      <form onSubmit={onSubmit}>
        <fieldset disabled={loading}>
            <input type="hidden" value={email} />

            <div className="mb-3">
            <label className="form-label text-muted">New Password</label>
            <div className="password-wrapper">
                <input 
                    type={showPass ? "text" : "password"} 
                    className="form-control" 
                    required 
                    value={password} 
                    onChange={e => setPassword(e.target.value)}
                    placeholder="8+ characters"
                />
                <span className="password-toggle-icon" onClick={() => setShowPass(!showPass)}>
                    {showPass ? <FaEyeSlash /> : <FaEye />}
                </span>
            </div>
            </div>

            <div className="mb-4">
            <label className="form-label text-muted">Confirm Password</label>
            <div className="password-wrapper">
                <input 
                    type={showConfirm ? "text" : "password"} 
                    className="form-control" 
                    required 
                    value={passwordConfirmation} 
                    onChange={e => setPasswordConfirmation(e.target.value)}
                    placeholder="Repeat password"
                />
                <span className="password-toggle-icon" onClick={() => setShowConfirm(!showConfirm)}>
                    {showConfirm ? <FaEyeSlash /> : <FaEye />}
                </span>
            </div>
            </div>

            <button type="submit" className="btn btn-success-custom w-100 mb-3" disabled={loading}>
                RESET PASSWORD
            </button>
        </fieldset>
      </form>
    </div>
  );
}