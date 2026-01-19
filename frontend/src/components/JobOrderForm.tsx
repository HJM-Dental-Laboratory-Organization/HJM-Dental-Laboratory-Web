import { useState } from 'react';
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
import { Client, Clinic, JobOrder } from '../types/api';
import { jobOrderService } from '../services';

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: () => Promise<void>;
  clients: Client[];
  clinics: Clinic[];
}

export function JobOrderForm({ open, onClose, onSubmit, clients, clinics }: Props) {
  const [clientId, setClientId] = useState<number | ''>('');
  const [clinicId, setClinicId] = useState<number | ''>('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientId || !clinicId || !description.trim()) return;

    try {
      setSubmitting(true);
      setError(null);
      await jobOrderService.create({
        clientID: clientId,
        caseID: clinicId,
        jobOrderDescription: description.trim(),
        jobOrderStatus: 'new',
      });
      setClientId('');
      setClinicId('');
      setDescription('');
      await onSubmit();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create job order');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>Create Job Order</DialogTitle>
        <DialogContent>
          <FormControl fullWidth margin="dense" sx={{ mb: 2 }}>
            <InputLabel>Client</InputLabel>
            <Select
              value={clientId}
              label="Client"
              onChange={(e) => setClientId(e.target.value as number)}
              required
            >
              {clients.map(client => (
                <MenuItem key={client.clientID} value={client.clientID}>
                  {client.clientName}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth margin="dense" sx={{ mb: 2 }}>
            <InputLabel>Clinic</InputLabel>
            <Select
              value={clinicId}
              label="Clinic"
              onChange={(e) => setClinicId(e.target.value as number)}
              required
            >
              {clinics.map(clinic => (
                <MenuItem key={clinic.clinicID} value={clinic.clinicID}>
                  {clinic.clinicName}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            margin="dense"
            label="Description"
            fullWidth
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            multiline
            rows={3}
            required
          />

          {error && (
            <div style={{ color: 'red', marginTop: 8 }}>{error}</div>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button 
            type="submit"
            variant="contained"
            disabled={submitting || !clientId || !clinicId || !description.trim()}
          >
            Create Order
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}