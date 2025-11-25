export default function TermsModal({ show, onClose }) {
  if (!show) return null;

  return (
    <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }} tabIndex="-1">
      <div className="modal-dialog modal-dialog-scrollable modal-lg">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title fw-bold text-dark">Terms of Service</h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          <div className="modal-body text-start text-muted">
            <p><small>Last Updated: November 2025</small></p>

            <h6 className="fw-bold text-dark mt-3">1. Acceptance of Terms</h6>
            <p>By creating an account and using <strong>TaskFlow</strong>, you agree to comply with and be bound by these Terms of Service. If you do not agree to these terms, please do not use our services.</p>
            
            <h6 className="fw-bold text-dark mt-3">2. Description of Service</h6>
            <p>TaskFlow is a collaborative project management tool that provides Kanban boards, task tracking, and real-time team collaboration features. We reserve the right to modify or discontinue the service at any time.</p>

            <h6 className="fw-bold text-dark mt-3">3. User Accounts & Security</h6>
            <ul>
                <li>You must provide a valid email address and full name to complete the registration process.</li>
                <li>You are responsible for maintaining the security of your account and password. TaskFlow cannot and will not be liable for any loss or damage from your failure to comply with this security obligation.</li>
                <li>Email verification is required to activate your account fully.</li>
            </ul>

            <h6 className="fw-bold text-dark mt-3">4. Acceptable Use</h6>
            <p>You agree not to use the Service to:</p>
            <ul>
                <li>Upload or post content that is unlawful, harmful, or offensive.</li>
                <li>Attempt to disrupt our servers, API, or real-time broadcasting services.</li>
                <li>Create multiple accounts for the purpose of abuse.</li>
            </ul>

            <h6 className="fw-bold text-dark mt-3">5. Intellectual Property</h6>
            <p>Your project data (tasks, descriptions, boards) belongs to you. The TaskFlow source code, design, and branding are the exclusive property of TaskFlow.</p>

            <h6 className="fw-bold text-dark mt-3">6. Termination</h6>
            <p>We may terminate or suspend your access to our Service immediately, without prior notice, for any reason whatsoever, including without limitation if you breach the Terms.</p>
            
            <h6 className="fw-bold text-dark mt-3">7. Disclaimer</h6>
            <p>The service is provided on an "AS IS" and "AS AVAILABLE" basis. TaskFlow makes no warranties regarding the reliability or availability of the real-time synchronization features.</p>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Close</button>
          </div>
        </div>
      </div>
    </div>
  );
}