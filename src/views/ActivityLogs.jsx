import { useEffect, useState } from "react";
import api from "../api/axios";
import { FaHistory, FaUserCircle, FaSearch, FaChevronLeft, FaChevronRight, FaSort, FaSortUp, FaSortDown } from "react-icons/fa";

export default function ActivityLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // --- DATATABLE STATES ---
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortConfig, setSortConfig] = useState({ key: 'created_at', direction: 'desc' }); // Default sort by Date DESC

  useEffect(() => {
    api.get('/activity-logs')
      .then(({ data }) => {
        setLogs(data.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // --- LOGIC: SEARCH, SORT, PAGINATION ---

  // 1. Filter based on Search
  const filteredLogs = logs.filter(log => 
    log.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.action.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // 2. Sorting
  const sortedLogs = [...filteredLogs].sort((a, b) => {
    if (a[sortConfig.key] < b[sortConfig.key]) {
      return sortConfig.direction === 'asc' ? -1 : 1;
    }
    if (a[sortConfig.key] > b[sortConfig.key]) {
      return sortConfig.direction === 'asc' ? 1 : -1;
    }
    return 0;
  });

  // 3. Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentLogs = sortedLogs.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(sortedLogs.length / itemsPerPage);

  // Handlers
  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (name) => {
    if (sortConfig.key !== name) return <FaSort className="text-muted opacity-25" />;
    if (sortConfig.direction === 'asc') return <FaSortUp className="text-primary" />;
    return <FaSortDown className="text-primary" />;
  };

  return (
    <div className="container py-4" style={{ maxWidth: '1100px' }}>
      
      {/* HEADER */}
      <div className="d-flex align-items-center gap-3 mb-4">
        <div className="bg-white p-3 rounded-circle shadow-sm" style={{ color: 'var(--brand-primary)' }}>
            <FaHistory size={24} />
        </div>
        <div>
            <h2 className="fw-bold mb-0">Activity Logs</h2>
            <p className="text-muted mb-0">Track all activities and changes in the system.</p>
        </div>
      </div>

      {/* DATATABLE CARD */}
      <div className="modern-card p-4 shadow-sm border-0 bg-white rounded-3">
        
        {/* CONTROLS (Search & Entries) */}
        <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-3">
            <div className="d-flex align-items-center gap-2">
                <small className="text-muted fw-bold">Show</small>
                <select 
                    className="form-select form-select-sm border-primary bg-light" 
                    style={{width: '70px'}}
                    value={itemsPerPage}
                    onChange={(e) => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }}
                >
                    <option value="5">5</option>
                    <option value="10">10</option>
                    <option value="20">20</option>
                    <option value="50">50</option>
                </select>
                <small className="text-muted fw-bold">entries</small>
            </div>

            <div className="position-relative" style={{ width: '250px' }}>
                <FaSearch className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted" />
                <input 
                    type="text" 
                    className="form-control ps-5 bg-light border-0" 
                    placeholder="Search logs..." 
                    value={searchTerm}
                    onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                />
            </div>
        </div>

        {/* TABLE */}
        <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 border-top">
                <thead className="bg-light">
                    <tr>
                        <th className="py-3 ps-3 text-muted small text-uppercase" style={{width: '5%'}}>#</th>
                        <th 
                            className="py-3 text-muted small text-uppercase cursor-pointer" 
                            style={{width: '25%', cursor:'pointer'}}
                            onClick={() => requestSort('user')}
                        >
                            <div className="d-flex align-items-center gap-1">User {getSortIcon('user')}</div>
                        </th>
                        <th 
                            className="py-3 text-muted small text-uppercase cursor-pointer" 
                            style={{width: '15%', cursor:'pointer'}}
                            onClick={() => requestSort('action')}
                        >
                            <div className="d-flex align-items-center gap-1">Action {getSortIcon('action')}</div>
                        </th>
                        <th className="py-3 text-muted small text-uppercase" style={{width: '35%'}}>Description</th>
                        <th 
                            className="py-3 text-muted small text-uppercase cursor-pointer" 
                            style={{width: '20%', cursor:'pointer'}}
                            onClick={() => requestSort('created_at')}
                        >
                            <div className="d-flex align-items-center gap-1">Date & Time {getSortIcon('created_at')}</div>
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {loading ? (
                        <tr><td colSpan="5" className="text-center py-5 text-muted">Loading logs...</td></tr>
                    ) : currentLogs.length === 0 ? (
                        <tr><td colSpan="5" className="text-center py-5 text-muted">No matching records found.</td></tr>
                    ) : (
                        currentLogs.map((log, index) => (
                            <tr key={log.id}>
                                <td className="ps-3 fw-bold text-muted">
                                    {indexOfFirstItem + index + 1}
                                </td>
                                <td>
                                    <div className="d-flex align-items-center gap-2">
                                        {log.user.avatar_url ? (
                                            <img src={log.user.avatar_url} className="rounded-circle border" width="30" height="30" alt="Av" />
                                        ) : (
                                            <FaUserCircle className="text-secondary" size={28} />
                                        )}
                                        <span className="fw-bold text-dark small">{log.user.name}</span>
                                    </div>
                                </td>
                                <td>
                                    <span className={`badge rounded-pill px-2 py-1 border ${
                                        log.action.includes('Delete') ? 'bg-danger-subtle text-danger border-danger-subtle' : 
                                        log.action.includes('Create') ? 'bg-success-subtle text-success border-success-subtle' : 
                                        log.action.includes('Security') ? 'bg-warning-subtle text-dark border-warning-subtle' :
                                        'bg-primary-subtle text-primary border-primary-subtle'
                                    }`} style={{fontSize: '0.75rem'}}>
                                        {log.action}
                                    </span>
                                </td>
                                <td className="text-muted small">{log.description}</td>
                                <td className="text-muted small fw-bold">{log.created_at}</td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>

        {/* PAGINATION FOOTER */}
        <div className="d-flex justify-content-between align-items-center mt-3 pt-3 border-top">
            <small className="text-muted">
                Showing <span className="fw-bold text-dark">{filteredLogs.length === 0 ? 0 : indexOfFirstItem + 1}</span> to <span className="fw-bold text-dark">{Math.min(indexOfLastItem, filteredLogs.length)}</span> of <span className="fw-bold text-dark">{filteredLogs.length}</span> entries
            </small>

            <nav>
                <ul className="pagination pagination-sm mb-0 gap-1">
                    <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                        <button className="page-link rounded border-0 bg-light text-dark" onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}>
                            <FaChevronLeft size={10} />
                        </button>
                    </li>
                    
                    {/* Page Numbers */}
                    {[...Array(totalPages)].map((_, i) => (
                        <li key={i} className="page-item">
                            <button 
                                className={`page-link rounded border-0 fw-bold ${currentPage === i + 1 ? 'bg-primary text-white' : 'bg-light text-dark'}`}
                                onClick={() => setCurrentPage(i + 1)}
                            >
                                {i + 1}
                            </button>
                        </li>
                    ))}

                    <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                        <button className="page-link rounded border-0 bg-light text-dark" onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}>
                            <FaChevronRight size={10} />
                        </button>
                    </li>
                </ul>
            </nav>
        </div>

      </div>
    </div>
  );
}