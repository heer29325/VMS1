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
  Chip,
  IconButton,
  TextField,
  InputAdornment,
  Button,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { Search, CheckCircle, Cancel, Print, QrCode } from '@mui/icons-material';
import { useGetAppointmentsQuery, useCheckInMutation, useCheckOutMutation } from '../../api/visitorApi';

export const Visitors: React.FC = () => {
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [actionType, setActionType] = useState<'checkin' | 'checkout'>('checkin');
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data, isLoading, error, refetch } = useGetAppointmentsQuery({});
  const [checkIn] = useCheckInMutation();
  const [checkOut] = useCheckOutMutation();

  const handleAction = (id: number, type: 'checkin' | 'checkout') => {
    setSelectedId(id);
    setActionType(type);
    setDialogOpen(true);
  };

  const confirmAction = async () => {
    if (!selectedId) return;
    try {
      if (actionType === 'checkin') {
        await checkIn(selectedId).unwrap();
      } else {
        await checkOut(selectedId).unwrap();
      }
      refetch();
    } catch (err) {
      console.error(err);
    } finally {
      setDialogOpen(false);
      setSelectedId(null);
    }
  };

  const appointments = data?.data || [];
  const filtered = appointments.filter((app: any) =>
    [app.visitor.first_name, app.visitor.last_name, app.visitor.email, app.visitor.mobile]
      .join(' ')
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  if (isLoading) return <CircularProgress />;
  if (error) return <Alert severity="error">Failed to load visitors</Alert>;

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h4">Visitors</Typography>
        <Button variant="contained" startIcon={<QrCode />}>Scan QR</Button>
      </Box>

      <TextField
        placeholder="Search by name, email, mobile..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        fullWidth
        sx={{ mb: 2 }}
        InputProps={{
          startAdornment: <InputAdornment position="start"><Search /></InputAdornment>,
        }}
      />

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Visitor</TableCell>
              <TableCell>Company</TableCell>
              <TableCell>Host</TableCell>
              <TableCell>Visit Date</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow><TableCell colSpan={6} align="center">No visitors found</TableCell></TableRow>
            ) : (
              filtered.map((app: any) => (
                <TableRow key={app.id}>
                  <TableCell>{app.visitor.first_name} {app.visitor.last_name}</TableCell>
                  <TableCell>{app.visitor.company || '-'}</TableCell>
                  <TableCell>{app.host.user.full_name}</TableCell>
                  <TableCell>{new Date(app.visit_date).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Chip
                      label={app.status}
                      color={
                        app.status === 'CHECKED_IN' ? 'success' :
                        app.status === 'CHECKED_OUT' ? 'default' :
                        app.status === 'APPROVED' ? 'primary' :
                        app.status === 'PENDING' ? 'warning' : 'error'
                      }
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">
                    {app.status === 'APPROVED' && (
                      <IconButton color="primary" onClick={() => handleAction(Number(app.id), 'checkin')}>
                        <CheckCircle />
                      </IconButton>
                    )}
                    {app.status === 'CHECKED_IN' && (
                      <IconButton color="secondary" onClick={() => handleAction(Number(app.id), 'checkout')}>
                        <Cancel />
                      </IconButton>
                    )}
                    <IconButton color="info">
                      <Print />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)}>
        <DialogTitle>Confirm {actionType === 'checkin' ? 'Check-In' : 'Check-Out'}</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to {actionType} this visitor?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button onClick={confirmAction} variant="contained" color={actionType === 'checkin' ? 'success' : 'secondary'}>
            Confirm
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};