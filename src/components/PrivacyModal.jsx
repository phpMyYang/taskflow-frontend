export default function PrivacyModal({ show, onClose }) {
  if (!show) return null;

  return (
    <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }} tabIndex="-1">
      <div className="modal-dialog modal-dialog-scrollable modal-lg">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title fw-bold text-dark">Privacy Policy</h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          <div className="modal-body text-start text-muted">
            <p><small>Last Updated: November 2025</small></p>

            <h6 className="fw-bold text-dark mt-3">1. Information We Collect</h6>
            <p>When you use TaskFlow, we collect the following information:</p>
            <ul>
                <li><strong>Personal Information:</strong> Your Name and Email Address provided during registration.</li>
                <li><strong>Account Credentials:</strong> Your password is stored securely using Bcrypt hashing. We do not have access to your raw password.</li>
                <li><strong>Content Data:</strong> Project titles, task descriptions, and board structures you create.</li>
            </ul>

            <h6 className="fw-bold text-dark mt-3">2. How We Use Your Information</h6>
            <p>We use the collected data to:</p>
            <ul>
                <li>Provide and maintain the Service.</li>
                <li>Authenticate your identity and secure your account.</li>
                <li>Send mandatory service emails such as Password Resets and Email Verifications (via PHPMailer).</li>
                <li>Enable real-time collaboration features using WebSockets.</li>
            </ul>

            <h6 className="fw-bold text-dark mt-3">3. Cookies and Local Storage</h6>
            <p>We use <strong>Local Storage</strong> to store your API Access Token (`ACCESS_TOKEN`) to keep you logged in. We do not use tracking cookies for advertising purposes.</p>

            <h6 className="fw-bold text-dark mt-3">4. Third-Party Services</h6>
            <p>We use <strong>Google ReCAPTCHA</strong> to protect our forms from spam and abuse. Your use of ReCAPTCHA is subject to the Google Privacy Policy and Terms of Use.</p>

            <h6 className="fw-bold text-dark mt-3">5. Data Security</h6>
            <p>We implement industry-standard security measures, including API Token authentication (Laravel Sanctum) and strict database access controls, to protect your personal information.</p>

            <h6 className="fw-bold text-dark mt-3">6. Contact Us</h6>
            <p>If you have any questions about this Privacy Policy, please contact us at privacy@taskflow.com.</p>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Close</button>
          </div>
        </div>
      </div>
    </div>
  );
}