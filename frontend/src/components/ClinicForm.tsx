import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
} from '@mui/material';
import { createClinic, updateClinic } from '../services/api';
import type { Clinic } from '../types/api';

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: () => Promise<void>;
  clinic?: Clinic | null;
}

export function ClinicForm({ open, onClose, onSubmit, clinic }: Props) {
  const [name, setName] = useState(clinic?.clinicName || '');
  const [address, setAddress] = useState(clinic?.clinicAddress || '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Reset form when clinic prop changes
  useEffect(() => {
    setName(clinic?.clinicName || '');
    setAddress(clinic?.clinicAddress || '');
  }, [clinic]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      setSubmitting(true);
      setError(null);
      const clinicData = {
        name: name.trim(),
        address: address.trim() || null
      };

      if (clinic) {
        await updateClinic(clinic.clinicID, clinicData);
      } else {
        await createClinic(clinicData);
      }

      setName('');
      setAddress('');
      await onSubmit();
    } catch (err) {
      setError(err instanceof Error ? err.message : `Failed to ${clinic ? 'update' : 'create'} clinic`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>{clinic ? 'Edit Clinic' : 'Add New Clinic'}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Clinic Name"
            fullWidth
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Address"
            fullWidth
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            multiline
            rows={2}
            sx={{ mb: 2 }}
          />
          {/* Phone field removed, not in schema */}
          {error && (
            <div style={{ color: 'red', marginTop: 8 }}>{error}</div>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button 
            type="submit"
            variant="contained"
            disabled={submitting || !name.trim()}
          >
            {clinic ? 'Update Clinic' : 'Add Clinic'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}