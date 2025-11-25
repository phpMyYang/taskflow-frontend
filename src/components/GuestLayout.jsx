import { Navigate, Outlet } from "react-router-dom";
import { useStateContext } from "../contexts/ContextProvider";

export default function GuestLayout() {
  const { token } = useStateContext();

  if (token) {
    return <Navigate to="/" />
  }

  return (
    <div className="auth-container">
      {/* LEFT SIDE: Logo, Image, and Description */}
      <div className="auth-left">
        
        {/* 1. LOGO & BRAND NAME (Updated to match Favicon) */}
        <div className="brand-logo">
            {/* Ito ang image na gamit mo sa favicon */}
            <img 
                src="https://cdn-icons-png.flaticon.com/512/906/906334.png" 
                alt="TaskFlow Logo" 
                style={{ width: '40px', height: '40px' }} 
            />
            <span>TASKFLOW</span>
        </div>

        {/* 2. ILLUSTRATION */}
        <img 
            src="https://img.freepik.com/free-vector/business-team-discussing-ideas-startup_74855-4380.jpg" 
            alt="TaskFlow Collaboration" 
            style={{ maxWidth: '80%', objectFit: 'contain', maxHeight: '400px' }}
        />

        {/* 3. DESCRIPTION */}
        <div className="auth-description">
            <h3>Manage Projects with Ease</h3>
            <p>
                TaskFlow is your ultimate collaborative platform designed to streamline workflows. 
                Organize tasks using our intuitive Kanban boards, track progress in real-time, 
                and boost your team's productivity all in one secure workspace.
            </p>
        </div>
      </div>

      {/* RIGHT SIDE: Forms Only */}
      <div className="auth-right">
        <Outlet />
        
        <div className="mt-5 text-center text-muted small">
            © 2025 TaskFlow, All Rights Reserved.
        </div>
      </div>
    </div>
  );
}