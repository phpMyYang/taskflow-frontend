import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom"; 
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import api from "../api/axios";
import { FaPlus, FaArrowLeft, FaEllipsisV, FaEdit, FaTrash, FaCalendarAlt, FaExclamationCircle, FaHistory, FaStar, FaCheckCircle, FaUserPlus, FaUsers } from "react-icons/fa";
import { toast } from 'react-toastify';

// Import Modals
import EditTaskModal from "../components/EditTaskModal";
import InviteMemberModal from "../components/InviteMemberModal";
import MembersModal from "../components/MembersModal";

export default function BoardView() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Add Task States
  const [addingToBoardId, setAddingToBoardId] = useState(null);
  const [newTaskData, setNewTaskData] = useState({ title: "", description: "", due_date: "" });

  // UI States
  const [activeMenuId, setActiveMenuId] = useState(null);
  const [editingTask, setEditingTask] = useState(null);
  
  // Modal States
  const [showEditModal, setShowEditModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showMembersModal, setShowMembersModal] = useState(false);

  useEffect(() => {
    fetchProject();
  }, [id]);

  const fetchProject = () => {
    api.get(`/projects/${id}`)
      .then(({ data }) => {
        setProject(data.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  // --- INVITE LOGIC ---
  const handleInvite = (email, onSuccess, onError) => {
      // 1. Start Loading Toast
      const toastId = toast.loading("Sending invitation..."); 

      api.post(`/projects/${id}/invite`, { email })
         .then((response) => {
             // 2. Update Toast to Success
             toast.update(toastId, { 
                 render: response.data.message, 
                 type: "success", 
                 isLoading: false, 
                 autoClose: 5000 
             });
             
             if(onSuccess) onSuccess();
         })
         .catch((err) => {
             const response = err.response;
             let errorMsg = "Failed to invite user.";

             if (response && response.status === 404) {
                 errorMsg = "User email not found in TaskFlow.";
             } else if (response && response.status === 409) {
                 errorMsg = "User is already a member.";
             }
             
             // 3. Update Toast to Error
             toast.update(toastId, { 
                 render: errorMsg, 
                 type: "error", 
                 isLoading: false, 
                 autoClose: 5000 
             });

             if(onError) onError();
         });
  };

  // --- TASK ACTIONS ---
  const createTask = (ev, boardId) => {
    ev.preventDefault();
    if (!newTaskData.title) return;

    api.post('/tasks', { ...newTaskData, board_id: boardId })
    .then(() => {
      setNewTaskData({ title: "", description: "", due_date: "" });
      setAddingToBoardId(null);
      fetchProject(); 
      toast.success("Task created!");
    })
    .catch(() => toast.error("Failed to create task"));
  }

  const deleteTask = (taskId) => {
    if(!window.confirm("Delete this task?")) return;
    api.delete(`/tasks/${taskId}`)
       .then(() => {
           fetchProject();
           toast.success("Task deleted");
       })
       .catch(() => toast.error("Failed to delete task"));
  };

  const updateTask = (taskId, updatedData) => {
      api.put(`/tasks/${taskId}`, updatedData)
         .then(() => {
             setShowEditModal(false);
             setEditingTask(null);
             fetchProject();
             toast.success("Task updated!");
         })
         .catch(() => toast.error("Failed to update task"));
  };

  const openEditModal = (task) => {
      setEditingTask(task);
      setShowEditModal(true);
      setActiveMenuId(null);
  };

  // --- DRAG AND DROP (UPDATED FOR INSTANT DATE) ---
  const onDragEnd = (result) => {
    const { source, destination, draggableId } = result;

    // 1. Basic Checks
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    // 2. Clone Project Data
    const newProject = { ...project };
    
    // 3. Find Boards
    const sourceBoard = newProject.boards.find(b => b.id === source.droppableId);
    const destBoard = newProject.boards.find(b => b.id === destination.droppableId);
    
    // 4. Move the Task in Array
    const [movedTask] = sourceBoard.tasks.splice(source.index, 1);

    // --- OPTIMISTIC UPDATE: Set completed_at immediately ---
    const isDestDone = destBoard.name.toLowerCase().includes('done');
    
    if (isDestDone) {
        // Set current timestamp immediately for UI update
        movedTask.completed_at = new Date().toISOString(); 
    } else {
        // Clear timestamp if moved out of Done
        movedTask.completed_at = null;
    }
    // -------------------------------------------------------

    destBoard.tasks.splice(destination.index, 0, movedTask);

    // 5. Update UI Immediately
    setProject(newProject);

    // 6. Send Request to Backend
    api.put(`/tasks/${draggableId}/move`, {
        board_id: destination.droppableId,
        position: destination.index
    }).catch(err => {
        console.error("Failed to move task:", err);
        fetchProject(); // Revert if backend fails
    });
  };

  const formatDate = (dateString) => {
      if(!dateString) return null;
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  // --- BADGE LOGIC ---
  const renderDateBadge = (task, boardName) => {
      if (!task.due_date) return null;

      const dueDate = new Date(task.due_date);
      const now = new Date();
      dueDate.setHours(0,0,0,0);
      now.setHours(0,0,0,0);

      const isDone = boardName.toLowerCase().includes('done');
      const isPastDue = now > dueDate;

      // 1. DONE CARD LOGIC (Detailed View)
      if (isDone) {
          let statusBadge = (
             <span className="badge bg-success text-white border border-success mb-1" style={{fontSize: '0.65rem'}}>
                <FaStar className="me-1" /> Great!
             </span>
          );
          
          let completedDateStr = "Just now";

          if (task.completed_at) {
              const completedDate = new Date(task.completed_at);
              completedDate.setHours(0,0,0,0);
              completedDateStr = formatDate(task.completed_at);

              if (completedDate > dueDate) {
                  statusBadge = (
                    <span className="badge bg-warning text-dark border border-warning mb-1" style={{fontSize: '0.65rem'}}>
                        <FaHistory className="me-1" /> Late Task
                    </span>
                  );
              }
          }

          return (
            <div className="w-100 bg-light p-2 rounded border mt-2">
                <div className="d-flex justify-content-between align-items-start mb-1">
                    {statusBadge}
                    <FaCheckCircle className="text-success opacity-50" />
                </div>
                <div className="d-flex flex-column text-muted" style={{ fontSize: '0.7rem', lineHeight: '1.4' }}>
                    <div className="d-flex justify-content-between">
                        <span>Due:</span>
                        <span className="fw-bold">{formatDate(task.due_date)}</span>
                    </div>
                    {task.completed_at && (
                        <div className="d-flex justify-content-between text-dark">
                            <span>Finished:</span>
                            <span className="fw-bold">{completedDateStr}</span>
                        </div>
                    )}
                </div>
            </div>
          );
      }

      // 2. PAST DUE LOGIC (Active Task)
      if (isPastDue) {
          return (
            <span className="task-date fw-bold px-2 py-1 rounded bg-danger-subtle text-danger border border-danger-subtle mt-2" style={{ fontSize: '0.7rem', display: 'inline-flex' }}>
                <FaExclamationCircle className="me-1" /> Past Due: {formatDate(task.due_date)}
            </span>
          );
      }

      // 3. NORMAL DUE DATE
      return (
        <span className="task-date fw-bold px-2 py-1 rounded bg-light text-muted border mt-2" style={{ fontSize: '0.7rem', display: 'inline-flex' }}>
            <FaCalendarAlt className="me-1" /> {formatDate(task.due_date)}
        </span>
      );
  };

  if (loading) return <div className="text-center mt-5 py-5 text-muted">Loading Board...</div>;
  if (!project) return <div className="text-center mt-5 py-5">Project not found.</div>;

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      {/* --- MODALS --- */}
      <EditTaskModal 
        show={showEditModal} 
        onClose={() => setShowEditModal(false)} 
        task={editingTask} 
        onSave={updateTask} 
      />
      
      <InviteMemberModal 
        show={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        onInvite={handleInvite}
      />

      <MembersModal 
        show={showMembersModal}
        onClose={() => setShowMembersModal(false)}
        project={project}
        onUpdate={fetchProject}
      />

      <div className="container-fluid h-100 d-flex flex-column" onClick={() => setActiveMenuId(null)}>
        
        {/* HEADER */}
        <div className="d-flex justify-content-center mb-4 pt-4 px-3">
            <div className="bg-white shadow-sm d-flex align-items-center px-4 py-3" style={{ borderRadius: '16px', maxWidth: '900px', width: '100%', border: '1px solid rgba(0,0,0,0.05)' }}>
                
                <Link to="/" className="btn-back-custom me-4 flex-shrink-0" style={{ width: '40px', height: '40px' }}>
                    <FaArrowLeft size={16} />
                </Link>

                <div className="flex-grow-1 py-1">
                    <div className="d-flex align-items-center gap-2 flex-wrap">
                        <h4 className="fw-bold mb-0 text-dark" style={{ letterSpacing: '-0.5px' }}>{project.title}</h4>
                        <span className="badge bg-light text-secondary border rounded-pill" style={{ fontSize: '0.7rem' }}>Project</span>
                    </div>
                    {project.description && (
                        <p className="text-muted mb-0 mt-2 small" style={{ maxWidth: '650px', whiteSpace: 'pre-wrap', lineHeight: '1.5' }}>{project.description}</p>
                    )}
                </div>
                
                {/* RIGHT SIDE BUTTONS */}
                <div className="d-flex align-items-center gap-2 border-start ps-4 ms-3">
                    
                    {/* MEMBERS BUTTON */}
                    <button 
                        onClick={() => setShowMembersModal(true)}
                        className="btn btn-light btn-sm text-muted d-flex align-items-center gap-2 border"
                        title="Manage Members"
                    >
                        <FaUsers /> <span className="d-none d-sm-inline">{project.members?.length || 1}</span>
                    </button>

                    {/* INVITE BUTTON */}
                    <button 
                        onClick={() => setShowInviteModal(true)}
                        className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-2"
                    >
                        <FaUserPlus /> <span className="d-none d-sm-inline">Invite</span>
                    </button>
                </div>
            </div>
        </div>
        
        {/* BOARD SCROLL AREA */}
        <div className="board-scroll-container d-flex gap-4 flex-grow-1 align-items-start justify-content-center">
          {project.boards.map(board => (
            <Droppable key={board.id} droppableId={board.id}>
              {(provided) => (
                <div className="board-column shadow-sm" ref={provided.innerRef} {...provided.droppableProps}>
                  
                  <div className="board-column-header">
                    <span>{board.name}</span>
                    <span className="count-badge">{board.tasks.length}</span>
                  </div>

                  <div className="task-list-area">
                    {board.tasks.map((task, index) => (
                      <Draggable key={task.id} draggableId={task.id} index={index}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className="task-card"
                            style={{ 
                                ...provided.draggableProps.style,
                                transform: snapshot.isDragging ? provided.draggableProps.style.transform : "translate(0,0)",
                            }} 
                          >
                            <button 
                                className="task-menu-btn"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveMenuId(activeMenuId === task.id ? null : task.id);
                                }}
                            >
                                <FaEllipsisV />
                            </button>

                            {activeMenuId === task.id && (
                                <div className="task-dropdown" onClick={(e) => e.stopPropagation()}>
                                    <button onClick={() => openEditModal(task)}>
                                        <FaEdit className="text-primary" /> Edit
                                    </button>
                                    <button className="text-danger" onClick={() => deleteTask(task.id)}>
                                        <FaTrash /> Delete
                                    </button>
                                </div>
                            )}

                            <div className="fw-bold text-dark mb-1 pe-3">{task.title}</div>
                            
                            {task.description && (
                                <p className="text-muted mb-1 small" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontSize: '0.85rem' }}>
                                    {task.description}
                                </p>
                            )}
                            
                            {/* DYNAMIC FOOTER (Rendered by Function) */}
                            {renderDateBadge(task, board.name)}

                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}

                    {/* CREATE FORM */}
                    {addingToBoardId === board.id && (
                      <form onSubmit={(ev) => createTask(ev, board.id)} className="mt-2 p-2 bg-white rounded border">
                         <input 
                            autoFocus
                            className="form-control form-control-sm mb-2 fw-bold" 
                            placeholder="Task Title..."
                            value={newTaskData.title}
                            onChange={ev => setNewTaskData({...newTaskData, title: ev.target.value})}
                         />
                         <textarea 
                            className="form-control form-control-sm mb-1" 
                            placeholder="Description (Max 200 chars)..."
                            rows="2"
                            maxLength={200}
                            value={newTaskData.description}
                            onChange={ev => setNewTaskData({...newTaskData, description: ev.target.value})}
                         />
                         <small className="text-muted d-block text-end mb-2" style={{fontSize: '0.6rem'}}>
                            {newTaskData.description.length}/200
                         </small>

                         <input 
                            type="date"
                            className="form-control form-control-sm mb-2"
                            value={newTaskData.due_date}
                            onChange={ev => setNewTaskData({...newTaskData, due_date: ev.target.value})}
                         />
                         <div className="d-flex gap-2">
                            <button type="submit" className="btn btn-success-custom btn-sm px-3 w-100">Add Task</button>
                            <button type="button" onClick={() => setAddingToBoardId(null)} className="btn btn-light btn-sm">Cancel</button>
                         </div>
                      </form>
                    )}
                  </div>
                  
                  {addingToBoardId !== board.id && (
                    <button onClick={() => setAddingToBoardId(board.id)} className="btn-add-card">
                        <FaPlus /> Add Card
                    </button>
                  )}
                </div>
              )}
            </Droppable>
          ))}
        </div>
      </div>
    </DragDropContext>
  );
}