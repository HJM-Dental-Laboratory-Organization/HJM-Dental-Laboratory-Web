import { useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import { clientService } from '../services';

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: () => void;
}

export function ClientForm({ open, onClose, onSubmit }: Props) {
  const [clientName, setClientName] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim()) return;

    try {
      setSubmitting(true);
      setError(null);
      await clientService.create({ clientName: clientName.trim(), contactInfo: contactInfo.trim() || undefined });
      setClientName('');
      setContactInfo('');
      onSubmit();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create client');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <DialogTitle>Add New Client</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Client Name"
            fullWidth
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            required
          />
          <TextField
            margin="dense"
            label="Contact Info"
            fullWidth
            value={contactInfo}
            onChange={(e) => setContactInfo(e.target.value)}
          />
          {error && (
            <div style={{ color: 'red', marginTop: 8 }}>{error}</div>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={submitting || !(clientName && clientName.trim())}>
            Add Client
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
