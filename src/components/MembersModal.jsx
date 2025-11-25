import { useState } from "react";
import { FaTrash, FaUserCircle, FaCheckCircle, FaClock, FaCrown, FaSignOutAlt } from "react-icons/fa";
import api from "../api/axios";
import { toast } from "react-toastify";
import { useStateContext } from "../contexts/ContextProvider";

export default function MembersModal({ show, onClose, project, onUpdate }) {
  const [loading, setLoading] = useState(false);
  const { user: currentUser } = useStateContext(); 

  if (!show || !project) return null;

  // --- REMOVE MEMBER (Only Owner can do this) ---
  const handleRemove = (userId) => {
    if (!window.confirm("Are you sure you want to remove this member?")) return;
    
    setLoading(true);
    api.delete(`/projects/${project.id}/members/${userId}`)
       .then(() => {
           toast.success("Member removed.");
           onUpdate(); 
           setLoading(false);
       })
       .catch(() => {
           toast.error("Failed to remove member.");
           setLoading(false);
       });
  };

  // --- LEAVE PROJECT (Only Members can do this) ---
  const handleLeave = () => {
      if (!window.confirm("Are you sure you want to leave this project?")) return;

      setLoading(true);
      api.post(`/projects/${project.id}/leave`)
         .then(() => {
             toast.success("You left the project.");
             window.location.href = "/"; 
         })
         .catch(() => {
             toast.error("Failed to leave project.");
             setLoading(false);
         });
  }

  return (
    <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content shadow border-0">
          <div className="modal-header border-0 pb-0">
            <h5 className="modal-title fw-bold">Team Members</h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          <div className="modal-body">
            
            <div className="d-flex flex-column gap-3 mt-2">
                {project.members.map(member => {
                    // LOGIC VARIABLES
                    const targetIsOwner = String(member.id) === String(project.owner_id);
                    const isMe = String(member.id) === String(currentUser.id);
                    const amIOwnerOfProject = String(currentUser.id) === String(project.owner_id);
                    const isPending = member.pivot?.status === 'pending';

                    return (
                        <div key={member.id} className="d-flex align-items-center justify-content-between p-2 border rounded">
                            {/* LEFT SIDE: Avatar & Name */}
                            <div className="d-flex align-items-center gap-3">
                                <div className="bg-light rounded-circle d-flex align-items-center justify-content-center" style={{width: '40px', height: '40px'}}>
                                    <FaUserCircle size={24} className="text-secondary" />
                                </div>
                                <div>
                                    <div className="fw-bold text-dark d-flex align-items-center gap-2">
                                        {member.name} 
                                        {isMe && <span className="text-muted small fw-normal">(You)</span>}
                                    </div>
                                    <div className="small text-muted">{member.email}</div>
                                </div>
                            </div>

                            {/* RIGHT SIDE: Badges & Buttons */}
                            <div className="d-flex align-items-center gap-3">
                                
                                {/* --- BADGES --- */}
                                {targetIsOwner ? (
                                    <span className="badge bg-success-subtle text-success border border-success-subtle d-flex align-items-center gap-1">
                                        <FaCrown /> Owner
                                    </span>
                                ) : isPending ? (
                                    <span className="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle d-flex align-items-center gap-1">
                                        <FaClock /> Pending
                                    </span>
                                ) : (
                                    <span className="badge bg-primary-subtle text-primary border border-primary-subtle d-flex align-items-center gap-1">
                                        <FaCheckCircle /> Member
                                    </span>
                                )}

                                {/* --- BUTTONS --- */}
                                
                                {/* 1. LEAVE BUTTON (Icon Only) */}
                                {isMe && !targetIsOwner && (
                                    <button 
                                        onClick={handleLeave} 
                                        className="btn btn-outline-danger btn-sm" // Tinanggal ang d-flex at gap
                                        disabled={loading}
                                        title="Leave Project"
                                    >
                                        <FaSignOutAlt /> {/* Icon na lang, walang text */}
                                    </button>
                                )}

                                {/* 2. REMOVE BUTTON */}
                                {amIOwnerOfProject && !isMe && (
                                    <button 
                                        onClick={() => handleRemove(member.id)} 
                                        className="btn btn-light text-danger btn-sm border"
                                        disabled={loading}
                                        title="Remove Member"
                                    >
                                        <FaTrash />
                                    </button>
                                )}

                            </div>
                        </div>
                    );
                })}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}