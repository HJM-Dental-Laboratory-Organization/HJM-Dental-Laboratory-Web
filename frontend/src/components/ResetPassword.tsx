import React, { useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { Box } from '@mui/material';
import { resetPassword as resetPasswordApi } from '../services/api';
import { useTheme } from '../context/ThemeContext';
import { useEffect } from 'react';
import api from '../services/api';

const ResetPassword: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const emailFromLink = searchParams.get('email') || '';
  const navigate = useNavigate();
  const { darkMode } = useTheme();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isValidLink, setIsValidLink] = useState<boolean | null>(null);

  const panelColor = darkMode ? '#171a21' : '#ffffff';
  const borderColor = darkMode ? '#2a2f3a' : '#d9dce3';
  const textColor = darkMode ? '#e7ecf3' : '#101319';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    // Validate token and email presence
    if (!token) return setError('Missing token');
    const normalizedEmail = (emailFromLink || '').toString().trim().toLowerCase();
    const emailRegex = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
    if (!normalizedEmail || !emailRegex.test(normalizedEmail)) {
      return setError('Invalid or missing email in reset link');
    }
    if (isValidLink === false) return setError('Reset link is invalid or expired');
    if (!password || !confirm) return setError('Please fill in both fields');
    if (password !== confirm) return setError('Passwords do not match');
    setIsLoading(true);
    try {
      await resetPasswordApi(token, password);
      setSuccess(true);
      setTimeout(() => navigate('/login'), 1500);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to reset password');
    } finally {
      setIsLoading(false);
    }
  };

  // On mount, validate token+email with server
  useEffect(() => {
    let mounted = true;
    const validate = async () => {
      if (!token) {
        if (mounted) setIsValidLink(false);
        return;
      }
      try {
        const resp = await api.get('/auth/validate-reset', { params: { token, email: emailFromLink } });
        if (mounted) setIsValidLink(!!resp.data?.valid);
      } catch (err: any) {
        if (mounted) setIsValidLink(false);
      }
    };
    validate();
    return () => { mounted = false; };
  }, [token, emailFromLink]);

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100dvh', padding: '20px' }}>
      <Box sx={{ bgcolor: panelColor, border: `1px solid ${borderColor}`, borderRadius: '12px', padding: '28px', width: '100%', maxWidth: '420px' }}>
        <h2 style={{ marginTop: 0 }}>Reset Password</h2>
        <p style={{ color: '#6b7280' }}>Enter a new password for your account.</p>

        {error && <div style={{ color: 'red', padding: 12, border: '1px solid rgba(255,0,0,0.1)', borderRadius: 8 }}>{error}</div>}
        {isValidLink === false && <div style={{ color: 'red', padding: 12, border: '1px solid rgba(255,0,0,0.1)', borderRadius: 8 }}>This reset link is invalid or expired. Request a new reset link.</div>}
        {success && <div style={{ color: 'green', padding: 12, border: '1px solid rgba(0,255,0,0.1)', borderRadius: 8 }}>Password updated. Redirecting to login...</div>}

        {/* Show the email from the link (read-only) */}
        <div style={{ marginTop: 12 }}>
          <label style={{ display: 'block', fontSize: 13, marginBottom: 8, color: '#6b7280' }}>Account</label>
          <input
            type="email"
            value={emailFromLink}
            readOnly
            disabled
            style={{ padding: 12, borderRadius: 8, border: `1px solid ${borderColor}`, background: darkMode ? '#0f1216' : '#f3f4f6', color: textColor, width: '100%' }}
          />
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
          <input type="password" placeholder="New password" value={password} onChange={e => setPassword(e.target.value)} style={{ padding: 12, borderRadius: 8, border: `1px solid ${borderColor}`, background: darkMode ? '#1d222b' : '#fff', color: textColor }} />
          <input type="password" placeholder="Confirm password" value={confirm} onChange={e => setConfirm(e.target.value)} style={{ padding: 12, borderRadius: 8, border: `1px solid ${borderColor}`, background: darkMode ? '#1d222b' : '#fff', color: textColor }} />
          <button type="submit" disabled={isLoading || success} style={{ padding: '12px', borderRadius: 8, background: isLoading ? '#6fa3e8' : '#2f7dff', color: '#fff', border: 'none' }}>{isLoading ? 'Saving...' : 'Save Password'}</button>
        </form>

        <div style={{ marginTop: 12 }}>
          <Link to="/login">← Back to Login</Link>
        </div>
      </Box>
    </Box>
  );
}

export default ResetPassword;
