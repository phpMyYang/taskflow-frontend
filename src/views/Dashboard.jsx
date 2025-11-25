import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { useStateContext } from "../contexts/ContextProvider"; // Import Context
import { toast } from 'react-toastify';
import { FaPlus, FaFolderOpen, FaLayerGroup, FaEllipsisV, FaEdit, FaTrash, FaSave, FaTimes, FaCrown, FaUser } from "react-icons/fa"; 

export default function Dashboard() {
  const { searchQuery, user } = useStateContext(); // KUNIN ANG 'user' DITO
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Form States
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState(null); 

  // Dropdown State
  const [activeMenuId, setActiveMenuId] = useState(null);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = () => {
    api.get('/projects')
      .then(({ data }) => {
        setProjects(data.data); 
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  const onSubmit = (ev) => {
    ev.preventDefault();
    if (!title || !description) {
        toast.error("Please enter both title and description.");
        return;
    }

    const payload = { title, description };

    if (editingId) {
        api.put(`/projects/${editingId}`, payload)
           .then(() => {
               toast.success("Project updated successfully!");
               resetForm();
               fetchProjects();
           })
           .catch(() => toast.error("Failed to update project."));
    } else {
        api.post('/projects', payload)
           .then(() => {
               toast.success("Project created successfully!");
               resetForm();
               fetchProjects();
           })
           .catch(() => toast.error("Failed to create project."));
    }
  };

  const onDelete = (id) => {
    if(!window.confirm("Are you sure you want to delete this project?")) return;

    api.delete(`/projects/${id}`)
       .then(() => {
           toast.success("Project deleted.");
           fetchProjects();
       })
       .catch(() => toast.error("Failed to delete project."));
  };

  const onEditClick = (project) => {
      setEditingId(project.id);
      setTitle(project.title);
      setDescription(project.description || "");
      setActiveMenuId(null); 
      window.scrollTo(0, 0); 
  };

  const resetForm = () => {
      setTitle("");
      setDescription("");
      setEditingId(null);
  };

  const toggleMenu = (id) => {
    if (activeMenuId === id) setActiveMenuId(null);
    else setActiveMenuId(id);
  };

  const handleMouseLeave = () => setActiveMenuId(null);

  const filteredProjects = projects.filter(p => 
    p.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="container" style={{ maxWidth: '1000px' }}>
      
      {/* HEADER (Updated Style) */}
      <div className="d-flex align-items-center gap-3 mb-5">
        <div className="bg-white p-3 rounded-circle shadow-sm" style={{ color: 'var(--brand-primary)' }}>
            <FaLayerGroup size={24} />
        </div>
        <div>
            <h2 className="fw-bold mb-0">My Projects</h2>
            <p className="text-muted mb-0">Manage your workspace and tasks.</p>
        </div>
      </div>

      {/* FORM SECTION */}
      <div className="modern-card p-4 mb-4 shadow-sm border-0" style={{ borderLeft: '5px solid var(--brand-primary)' }}>
        <label className="fw-bold mb-2 text-muted text-uppercase small">
            {editingId ? "Edit Project" : "Start a New Project"}
        </label>
        
        <form onSubmit={onSubmit} className="d-flex gap-2 align-items-center">
            <div style={{ flex: 1 }}>
                <input 
                    type="text" 
                    className="form-control form-control-lg bg-light" 
                    placeholder="Project Title"
                    value={title}
                    onChange={ev => setTitle(ev.target.value)}
                    required 
                />
            </div>

            <div style={{ flex: 2, position: 'relative' }}>
                <input 
                    type="text" 
                    className="form-control form-control-lg bg-light" 
                    placeholder="Short Description"
                    value={description}
                    onChange={ev => setDescription(ev.target.value)}
                    maxLength={200} 
                    required 
                />
                <small className="text-muted position-absolute" style={{ right: '10px', bottom: '-20px', fontSize: '0.7rem' }}>
                    {description.length}/200 characters
                </small>
            </div>

            {editingId ? (
                <>
                    <button type="submit" className="btn btn-success-custom px-4 d-flex align-items-center gap-2" style={{ height: '48px' }}>
                        <FaSave /> Update
                    </button>
                    <button type="button" onClick={resetForm} className="btn btn-secondary px-3 d-flex align-items-center gap-2" style={{ height: '48px' }}>
                        <FaTimes /> Cancel
                    </button>
                </>
            ) : (
                <button type="submit" className="btn btn-success-custom px-4 d-flex align-items-center gap-2" style={{ height: '48px' }}>
                    <FaPlus /> Create
                </button>
            )}
        </form>
      </div>

      {/* LOADING STATE */}
      {loading && <div className="text-center py-5 text-muted">Loading your workspace...</div>}

      {/* EMPTY STATE */}
      {!loading && filteredProjects.length === 0 && (
        <div className="text-center py-5 bg-white rounded shadow-sm">
          <div className="text-muted mb-3" style={{ fontSize: '3rem' }}>📂</div>
          <h5>{searchQuery ? "No matching projects found" : "No projects found"}</h5>
          <p className="text-muted">
            {searchQuery ? `Try searching for something else.` : "Create your first project above to get started."}
          </p>
        </div>
      )}

      {/* PROJECTS GRID */}
      <div className="row mt-4">
        {filteredProjects.map(project => {
            // --- ROLE CHECK LOGIC ---
            const isOwner = user && project.owner && user.id === project.owner.id;

            return (
              <div className="col-md-6 col-lg-4 mb-4" key={project.id} onMouseLeave={handleMouseLeave}>
                <div className="modern-card h-100 p-4 d-flex flex-column position-relative">
                  
                  {/* 3-DOTS MENU (Only show if Owner) */}
                  {isOwner && (
                      <div className="card-actions">
                        <button className="btn-icon-only" onClick={() => toggleMenu(project.id)}>
                            <FaEllipsisV />
                        </button>
                        
                        {activeMenuId === project.id && (
                            <div className="card-dropdown">
                                <button onClick={() => onEditClick(project)}>
                                    <FaEdit className="me-2" /> Edit
                                </button>
                                <button className="text-danger" onClick={() => onDelete(project.id)}>
                                    <FaTrash className="me-2" /> Delete
                                </button>
                            </div>
                        )}
                      </div>
                  )}

                  <div className="d-flex justify-content-between align-items-start mb-3">
                      <div className="card-icon-bg">
                        <FaLayerGroup />
                      </div>
                      
                      {/* ROLE BADGE */}
                      {isOwner ? (
                          <span className="badge bg-success-subtle text-success border border-success-subtle d-flex align-items-center gap-1 me-4">
                              <FaCrown /> Owner
                          </span>
                      ) : (
                          <span className="badge bg-secondary-subtle text-secondary border border-secondary-subtle d-flex align-items-center gap-1 me-4">
                              <FaUser /> Member
                          </span>
                      )}
                  </div>

                  <h5 className="fw-bold mb-2 text-dark pe-3">{project.title}</h5>
                  
                  <p className="text-muted small mb-4 flex-grow-1" style={{ minHeight: '40px', wordWrap: 'break-word' }}>
                    {project.description}
                  </p>
                  
                  <div className="d-flex justify-content-between align-items-center pt-3 border-top">
                    <div className="d-flex align-items-center gap-2 text-muted small">
                        <span className="badge rounded-pill bg-light text-dark border">
                            {project.boards?.length || 0} Boards
                        </span>
                    </div>
                    
                    <Link to={`/projects/${project.id}`} className="btn-open-task text-decoration-none d-flex align-items-center gap-2">
                        Open <FaFolderOpen />
                    </Link>
                  </div>

                </div>
              </div>
            );
        })}
      </div>
    </div>
  );
}