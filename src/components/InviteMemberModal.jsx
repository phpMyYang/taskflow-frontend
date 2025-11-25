import { useState } from "react";

export default function InviteMemberModal({ show, onClose, onInvite }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  if (!show) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true); // Disable button to prevent double submit

    // Ipasa ang email pabalik sa BoardView
    onInvite(email, 
        () => {
            // On Success
            setLoading(false);
            setEmail("");
            onClose();
        }, 
        () => {
            // On Error
            setLoading(false);
        }
    );
  };

  return (
    <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content shadow border-0">
          <div className="modal-header border-0 pb-0">
            <h5 className="modal-title fw-bold">Invite Member</h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          <div className="modal-body">
            <p className="text-muted small">Add a team member to collaborate on this board.</p>
            
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="form-label text-muted small fw-bold">Email Address</label>
                <input 
                  type="email" 
                  className="form-control" 
                  placeholder="colleague@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              
              <div className="d-flex justify-content-end gap-2">
                <button type="button" className="btn btn-light" onClick={onClose} disabled={loading}>Cancel</button>
                
                {/* UPDATED BUTTON: Static text, but disabled when loading */}
                <button type="submit" className="btn btn-success-custom" disabled={loading}>
                    Send Invite
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}