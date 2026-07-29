import React, { useState } from 'react';
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  Snackbar,
} from '@mui/material';
import { useGetAppointmentsQuery, useApproveAppointmentMutation, useRejectAppointmentMutation } from '../../api/visitorApi';

export const Approvals: React.FC = () => {
  const { data, isLoading, error } = useGetAppointmentsQuery({ status: 'PENDING' });
  const [approve] = useApproveAppointmentMutation();
  const [reject] = useRejectAppointmentMutation();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [comments, setComments] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [actionType, setActionType] = useState<'approve' | 'reject'>('approve');
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  const handleAction = (id: number, type: 'approve' | 'reject') => {
    setSelectedId(id);
    setActionType(type);
    setDialogOpen(true);
  };

  const handleConfirm = async () => {
    if (!selectedId) return;
    try {
      if (actionType === 'approve') {
        await approve({ id: selectedId, comments }).unwrap();
      } else {
        await reject({ id: selectedId, comments }).unwrap();
      }
      setSnackbar({ open: true, message: `Appointment ${actionType}d successfully`, severity: 'success' });
    } catch (err) {
      setSnackbar({ open: true, message: 'Action failed', severity: 'error' });
    } finally {
      setDialogOpen(false);
      setComments('');
      setSelectedId(null);
    }
  };

  if (isLoading) return <CircularProgress />;
  if (error) return <Alert severity="error">Failed to load pending approvals</Alert>;

  const appointments = data?.data || [];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Pending Approvals</Typography>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Visitor</TableCell>
              <TableCell>Company</TableCell>
              <TableCell>Host</TableCell>
              <TableCell>Purpose</TableCell>
              <TableCell>Visit Date</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {appointments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center">No pending approvals</TableCell>
              </TableRow>
            ) : (
              appointments.map((app: any) => (
                <TableRow key={app.id}>
                  <TableCell>{app.visitor.first_name} {app.visitor.last_name}</TableCell>
                  <TableCell>{app.visitor.company || '-'}</TableCell>
                  <TableCell>{app.host.user.full_name}</TableCell>
                  <TableCell>{app.purpose}</TableCell>
                  <TableCell>{new Date(app.visit_date).toLocaleDateString()}</TableCell>
                  <TableCell><Chip label={app.status} color="warning" size="small" /></TableCell>
                  <TableCell align="right">
                    <Button variant="contained" color="success" size="small" sx={{ mr: 1 }} onClick={() => handleAction(Number(app.id), 'approve')}>
                      Approve
                    </Button>
                    <Button variant="contained" color="error" size="small" onClick={() => handleAction(Number(app.id), 'reject')}>
                      Reject
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Comment Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{actionType === 'approve' ? 'Approve' : 'Reject'} Appointment</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Comments (optional)"
            fullWidth
            multiline
            rows={3}
            value={comments}
            onChange={(e) => setComments(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleConfirm} color={actionType === 'approve' ? 'success' : 'error'} variant="contained">
            Confirm {actionType}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};