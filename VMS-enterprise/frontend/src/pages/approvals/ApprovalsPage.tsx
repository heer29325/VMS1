import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  TextField,
  DialogActions,
  IconButton,
  Tooltip,
} from '@mui/material';
import { Check, Close, Visibility } from '@mui/icons-material';
import { useGetAppointmentsQuery, useApproveAppointmentMutation, useRejectAppointmentMutation } from '../../api/visitorApi';

export const ApprovalsPage: React.FC = () => {
  const { data, isLoading, error, refetch } = useGetAppointmentsQuery({ status: 'PENDING' });
  const [approve, { isLoading: approving }] = useApproveAppointmentMutation();
  const [reject, { isLoading: rejecting }] = useRejectAppointmentMutation();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [comments, setComments] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [actionType, setActionType] = useState<'approve' | 'reject'>('approve');

  const handleAction = async () => {
    if (!selectedId) return;
    try {
      if (actionType === 'approve') {
        await approve({ id: selectedId, comments });
      } else {
        await reject({ id: selectedId, comments });
      }
      refetch();
      setDialogOpen(false);
      setComments('');
    } catch (err) {
      console.error(err);
    }
  };

  const openDialog = (id: number, type: 'approve' | 'reject') => {
    setSelectedId(id);
    setActionType(type);
    setDialogOpen(true);
  };

  const appointments = data?.data || [];

  if (isLoading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;
  if (error) return <Alert severity="error">Failed to load appointments</Alert>;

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
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {appointments.map((appt: any) => (
              <TableRow key={appt.id}>
                <TableCell>{`${appt.visitor.first_name} ${appt.visitor.last_name}`}</TableCell>
                <TableCell>{appt.visitor.company || '-'}</TableCell>
                <TableCell>{appt.host.user.full_name}</TableCell>
                <TableCell>{appt.purpose}</TableCell>
                <TableCell>{new Date(appt.visit_date).toLocaleDateString()}</TableCell>
                <TableCell>
                  <Tooltip title="Approve">
                    <IconButton color="success" onClick={() => openDialog(appt.id, 'approve')} disabled={approving || rejecting}>
                      <Check />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Reject">
                    <IconButton color="error" onClick={() => openDialog(appt.id, 'reject')} disabled={approving || rejecting}>
                      <Close />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="View Details">
                    <IconButton color="info">
                      <Visibility />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
            {appointments.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} align="center">No pending approvals</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)}>
        <DialogTitle>{actionType === 'approve' ? 'Approve' : 'Reject'} Appointment</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {actionType === 'approve' ? 'Confirm approval of this visit request.' : 'Confirm rejection of this visit request.'}
          </DialogContentText>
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
          <Button onClick={handleAction} color={actionType === 'approve' ? 'success' : 'error'}>
            Confirm
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};