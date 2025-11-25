import { useState, useEffect } from "react";
import api from "../api/axios";
import { useStateContext } from "../contexts/ContextProvider";
import { toast } from "react-toastify";
import { 
    FaUser, FaEnvelope, FaCamera, FaTrash, FaLock, FaEye, FaEyeSlash, 
    FaCalendarAlt, FaChartBar, FaChartPie, FaInfoCircle, FaUserCircle 
} from "react-icons/fa";
import { 
    PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid 
} from 'recharts';

export default function ProfileView() {
  const { user, setUser, setToken } = useStateContext();
  
  // -- STATES --
  const [name, setName] = useState(user.name || "");
  const [email, setEmail] = useState(user.email || "");
  const [avatar, setAvatar] = useState(null);
  const [preview, setPreview] = useState(user.avatar_url || null);
  
  // Password States
  const [passwords, setPasswords] = useState({ current: "", new: "", confirm: "" });
  const [showPass, setShowPass] = useState({ current: false, new: false, confirm: false });

  // Analytics States
  const [stats, setStats] = useState({ project_activity: [], task_distribution: [] });
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [showYearPicker, setShowYearPicker] = useState(false);

  // Calculate Total Tasks for Center Label
  const totalTasks = stats.task_distribution ? stats.task_distribution.reduce((acc, curr) => acc + curr.value, 0) : 0;

  // -- SYNC DATA ON RELOAD (Fix for empty inputs on refresh) --
  useEffect(() => {
    if (user) {
        setName(user.name || "");
        setEmail(user.email || "");
        setPreview(user.avatar_url || null);
    }
  }, [user]);

  // -- FETCH STATS ON LOAD --
  useEffect(() => {
    fetchStats(selectedYear);
  }, [selectedYear]);

  const fetchStats = (year) => {
    api.get(`/profile/stats?year=${year}`)
       .then(({ data }) => setStats(data))
       .catch(err => console.error(err));
  };

  // -- HANDLERS --
  const handleUpdateProfile = (ev) => {
    ev.preventDefault();
    const formData = new FormData();
    formData.append('name', name);
    formData.append('email', email);
    if (avatar) formData.append('avatar', avatar);
    
    const toastId = toast.loading("Updating profile...");
    api.post('/profile/update', formData, { headers: { "Content-Type": "multipart/form-data" } })
    .then(({ data }) => {
        setUser(data.user);
        toast.update(toastId, { render: "Profile updated!", type: "success", isLoading: false, autoClose: 3000 });
    })
    .catch(() => toast.update(toastId, { render: "Failed to update.", type: "error", isLoading: false, autoClose: 3000 }));
  };

  const handleChangePassword = (ev) => {
    ev.preventDefault();
    api.post('/profile/password', {
        current_password: passwords.current,
        new_password: passwords.new,
        new_password_confirmation: passwords.confirm
    })
    .then(() => {
        toast.success("Password changed successfully!");
        setPasswords({ current: "", new: "", confirm: "" });
    })
    .catch(err => toast.error(err.response?.data?.message || "Failed to change password"));
  };

  const handleDeleteAccount = () => {
      if(!window.confirm("Are you sure you want to delete your account? This action cannot be undone.")) return;

      const password = prompt("Please enter your password to confirm deletion:");
      if (!password) return;

      api.post('/profile/delete', { password })
         .then(() => {
             setToken(null);
             setUser({});
             window.location.href = "/login";
         })
         .catch(err => toast.error(err.response?.data?.message || "Deletion failed"));
  };

  const onImageChange = (e) => {
      const file = e.target.files[0];
      if (file) {
          setAvatar(file);
          setPreview(URL.createObjectURL(file));
      }
  };

  const getInitials = (n) => n ? n.split(' ').map(i => i[0]).join('').toUpperCase().substring(0, 2) : "U";

  // Colors & Tooltip
  const COLORS = ['#FF6D1F', '#222222', '#FFB74D']; 
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 shadow rounded border border-light">
          <p className="fw-bold mb-0 text-dark">{label}</p>
          <p className="text-muted mb-0 small">
            {payload[0].name === 'Projects' ? 'Projects Created:' : 'Tasks:'} 
            <span className="fw-bold ms-2 text-primary">{payload[0].value}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  const years = [2024, 2025, 2026, 2027];

  return (
    <div className="container py-4" style={{ maxWidth: '1100px' }}>
      
      {/* --- HEADER SECTION (Updated Style) --- */}
      <div className="d-flex align-items-center gap-3 mb-5">
        <div className="bg-white p-3 rounded-circle shadow-sm" style={{ color: 'var(--brand-primary)' }}>
            <FaUserCircle size={24} />
        </div>
        <div>
            <h2 className="fw-bold mb-0">My Profile</h2>
            <p className="text-muted mb-0">Manage your account settings and view your activity.</p>
        </div>
      </div>

      {/* --- ROW 1: PROFILE INFO & CHANGE PASSWORD --- */}
      <div className="row mb-4">
        
        {/* LEFT: PROFILE INFORMATION */}
        <div className="col-lg-6 mb-4 mb-lg-0">
            <div className="modern-card p-4 h-100 shadow-sm border-0">
                <h5 className="fw-bold mb-4 d-flex align-items-center gap-2">
                    <FaUser className="text-primary" /> Profile Information
                </h5>
                
                <form onSubmit={handleUpdateProfile}>
                    {/* Avatar Area */}
                    <div className="d-flex align-items-center gap-3 mb-4 p-3 bg-light rounded">
                        <div className="position-relative">
                            {preview ? (
                                <img src={preview} alt="Profile" className="rounded-circle object-fit-cover border border-2 border-white shadow-sm" style={{ width: '70px', height: '70px' }} />
                            ) : (
                                <div className="rounded-circle d-flex align-items-center justify-content-center bg-warning text-white fw-bold border border-2 border-white shadow-sm" style={{ width: '70px', height: '70px', fontSize: '1.5rem' }}>
                                    {getInitials(name)}
                                </div>
                            )}
                            <label className="btn btn-sm btn-dark position-absolute bottom-0 end-0 rounded-circle p-1" style={{cursor: 'pointer', width: '24px', height:'24px', display:'flex', alignItems:'center', justifyContent:'center'}}>
                                <FaCamera size={10} />
                                <input type="file" hidden onChange={onImageChange} />
                            </label>
                        </div>
                        <div>
                            <div className="fw-bold">{name}</div>
                            <small className="text-muted d-block">My Account</small>
                        </div>
                    </div>

                    {/* Inputs */}
                    <div className="mb-3">
                        <label className="form-label small text-muted fw-bold">Full Name</label>
                        <div className="input-group">
                            <span className="input-group-text bg-white border-end-0"><FaUser className="text-muted" /></span>
                            <input type="text" className="form-control border-start-0 ps-0" value={name} onChange={e => setName(e.target.value)} placeholder="Full Name" />
                        </div>
                    </div>
                    <div className="mb-4">
                        <label className="form-label small text-muted fw-bold">Email Address</label>
                        <div className="input-group">
                            <span className="input-group-text bg-white border-end-0"><FaEnvelope className="text-muted" /></span>
                            <input type="email" className="form-control border-start-0 ps-0" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email Address" />
                        </div>
                    </div>

                    <button type="submit" className="btn btn-success-custom w-100">Save Profile</button>
                </form>
            </div>
        </div>

        {/* RIGHT: CHANGE PASSWORD */}
        <div className="col-lg-6">
            <div className="modern-card p-4 h-100 shadow-sm border-0">
                <h5 className="fw-bold mb-4 d-flex align-items-center gap-2">
                    <FaLock className="text-primary" /> Change Password
                </h5>
                
                <form onSubmit={handleChangePassword}>
                    {/* ROW 1: Current */}
                    <div className="mb-3">
                        <label className="small text-muted fw-bold">Current Password</label>
                        <div className="input-group">
                            <span className="input-group-text bg-white border-end-0"><FaLock className="text-muted" /></span>
                            <input 
                                type={showPass.current ? "text" : "password"} 
                                className="form-control border-start-0 ps-0" 
                                value={passwords.current} 
                                onChange={e => setPasswords({...passwords, current: e.target.value})} 
                                placeholder="Enter current password" 
                            />
                            <span className="input-group-text bg-white border-start-0" style={{cursor:'pointer'}} onClick={() => setShowPass({...showPass, current: !showPass.current})}>
                                {showPass.current ? <FaEyeSlash className="text-muted"/> : <FaEye className="text-muted"/>}
                            </span>
                        </div>
                    </div>

                    {/* ROW 2: New */}
                    <div className="mb-3">
                        <label className="small text-muted fw-bold">New Password</label>
                        <div className="input-group">
                            <span className="input-group-text bg-white border-end-0"><FaLock className="text-muted" /></span>
                            <input 
                                type={showPass.new ? "text" : "password"} 
                                className="form-control border-start-0 ps-0" 
                                value={passwords.new} 
                                onChange={e => setPasswords({...passwords, new: e.target.value})} 
                                placeholder="Enter new password" 
                            />
                            <span className="input-group-text bg-white border-start-0" style={{cursor:'pointer'}} onClick={() => setShowPass({...showPass, new: !showPass.new})}>
                                {showPass.new ? <FaEyeSlash className="text-muted"/> : <FaEye className="text-muted"/>}
                            </span>
                        </div>
                        {/* Helper Note */}
                        <small className="text-muted d-block mt-1" style={{fontSize: '0.75rem'}}>
                            Must be at least 8 characters long.
                        </small>
                    </div>

                    {/* ROW 3: Confirm */}
                    <div className="mb-4">
                        <label className="small text-muted fw-bold">Confirm Password</label>
                        <div className="input-group">
                            <span className="input-group-text bg-white border-end-0"><FaLock className="text-muted" /></span>
                            <input 
                                type={showPass.confirm ? "text" : "password"} 
                                className="form-control border-start-0 ps-0" 
                                value={passwords.confirm} 
                                onChange={e => setPasswords({...passwords, confirm: e.target.value})} 
                                placeholder="Repeat new password" 
                            />
                            <span className="input-group-text bg-white border-start-0" style={{cursor:'pointer'}} onClick={() => setShowPass({...showPass, confirm: !showPass.confirm})}>
                                {showPass.confirm ? <FaEyeSlash className="text-muted"/> : <FaEye className="text-muted"/>}
                            </span>
                        </div>
                    </div>

                    <button type="submit" className="btn btn-success-custom w-100">Update Password</button>
                </form>
            </div>
        </div>
      </div>

      {/* --- ROW 2: ANALYTICS (DIAGRAM & PIE GRAPH) --- */}
      <div className="row mb-4">
        
        {/* LEFT: DIAGRAM (Bar Chart) */}
        <div className="col-lg-8 mb-4 mb-lg-0">
            <div className="modern-card p-4 h-100 shadow-sm border-0">
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h5 className="fw-bold d-flex align-items-center gap-2 mb-0">
                        <FaChartBar className="text-primary" /> Project Activity
                    </h5>
                    
                    {/* YEAR PICKER */}
                    <div className="position-relative">
                        <button className="btn btn-sm btn-light border d-flex align-items-center gap-2" onClick={() => setShowYearPicker(!showYearPicker)}>
                            <FaCalendarAlt className="text-muted" /> {selectedYear}
                        </button>
                        {showYearPicker && (
                            <div className="position-absolute end-0 mt-1 bg-white shadow rounded border p-1" style={{zIndex: 10}}>
                                {years.map(y => (
                                    <button key={y} className="btn btn-sm btn-white w-100 text-start dropdown-item" onClick={() => { setSelectedYear(y); setShowYearPicker(false); }}>
                                        {y}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <div style={{ width: '100%', height: 300 }}>
                    <ResponsiveContainer>
                        <BarChart data={stats.project_activity}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                            <XAxis dataKey="name" tick={{fontSize: 12, fill: '#888'}} axisLine={false} tickLine={false} />
                            <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#888'}} />
                            <Tooltip content={<CustomTooltip />} cursor={{fill: 'rgba(255, 109, 31, 0.1)'}} />
                            <Bar dataKey="Projects" fill="#FF6D1F" radius={[6, 6, 0, 0]} barSize={35} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>

        {/* RIGHT: PIE GRAPH (Boards) */}
        <div className="col-lg-4">
            <div className="modern-card p-4 h-100 shadow-sm border-0">
                <h5 className="fw-bold mb-4 d-flex align-items-center gap-2">
                    <FaChartPie className="text-primary" /> Task Overview
                </h5>
                
                <div style={{ width: '100%', height: 300, position: 'relative' }}>
                    {stats.task_distribution && stats.task_distribution.length > 0 ? (
                        <>
                            <ResponsiveContainer>
                                <PieChart>
                                    <Pie 
                                        data={stats.task_distribution} 
                                        cx="50%" cy="50%" 
                                        innerRadius={60} outerRadius={85} 
                                        paddingAngle={5}
                                        dataKey="value" 
                                        stroke="none"
                                    >
                                        {stats.task_distribution.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend verticalAlign="bottom" height={36} iconType="circle"/>
                                </PieChart>
                            </ResponsiveContainer>
                            
                            {/* CENTER TOTAL */}
                            <div className="position-absolute top-50 start-50 translate-middle text-center" style={{marginTop: '-20px'}}>
                                <h2 className="fw-bold m-0 text-dark">{totalTasks}</h2>
                                <small className="text-muted" style={{fontSize: '0.7rem'}}>TASKS</small>
                            </div>
                        </>
                    ) : (
                        <div className="d-flex flex-column align-items-center justify-content-center h-100 text-muted position-absolute top-0 start-0 w-100">
                            <FaChartPie size={40} className="mb-2 opacity-25" />
                            <small>No tasks yet.</small>
                        </div>
                    )}
                </div>
            </div>
        </div>
      </div>

      {/* --- ROW 3: DELETION --- */}
      <div className="row">
        <div className="col-12">
            <div className="modern-card p-4 border-start border-5 border-danger shadow-sm">
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
                    <div>
                        <h5 className="fw-bold text-danger mb-1 d-flex align-items-center gap-2">
                            <FaInfoCircle /> Deletion
                        </h5>
                        <p className="text-muted mb-0 small">
                            Permanently delete your account and all associated data. This action cannot be undone.
                        </p>
                    </div>
                    <button onClick={handleDeleteAccount} className="btn btn-outline-danger d-flex align-items-center gap-2 px-4">
                        <FaTrash /> Delete Account
                    </button>
                </div>
            </div>
        </div>
      </div>

    </div>
  );
}