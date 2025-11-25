import { useState, useEffect } from "react";

export default function EditTaskModal({ show, onClose, task, onSave }) {
  const [formData, setFormData] = useState({ title: "", description: "", due_date: "" });

useEffect(() => {
    if (task) {
      // FIX: Convert Database Date (ISO) to Input Date Format (YYYY-MM-DD)
      let dateValue = "";
      
      if (task.due_date) {
          // Kung ang date ay "2025-11-24 00:00:00", kukunin lang natin ang "2025-11-24"
          // Gumagamit tayo ng `split('T')[0]` o substring para safe.
          dateValue = task.due_date.split('T')[0].split(' ')[0];
      }

      setFormData({
        title: task.title || "",
        description: task.description || "",
        due_date: dateValue, 
      });
    }
  }, [task]);

  if (!show) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(task.id, formData);
  };

  return (
    <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content shadow border-0">
          <div className="modal-header border-0 pb-0">
            <h5 className="modal-title fw-bold">Edit Task</h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          <div className="modal-body">
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label text-muted small fw-bold">Title</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  required
                />
              </div>
              
              <div className="mb-3">
                <label className="form-label text-muted small fw-bold">Description</label>
                <div className="position-relative">
                    <textarea 
                        className="form-control" 
                        rows="3"
                        maxLength={200}
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                    />
                    <small className="text-muted position-absolute end-0 bottom-0 mb-1 me-2" style={{fontSize: '0.7rem'}}>
                        {formData.description.length}/200
                    </small>
                </div>
              </div>

              <div className="mb-4">
                <label className="form-label text-muted small fw-bold">Due Date</label>
                <input 
                  type="date" 
                  className="form-control"
                  value={formData.due_date}
                  onChange={(e) => setFormData({...formData, due_date: e.target.value})}
                />
              </div>
              
              <div className="d-flex justify-content-end gap-2">
                <button type="button" className="btn btn-light" onClick={onClose}>Cancel</button>
                <button type="submit" className="btn btn-success-custom">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}