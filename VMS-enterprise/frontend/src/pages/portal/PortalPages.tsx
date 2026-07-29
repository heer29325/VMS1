import React from 'react';
import { Alert, Box, Card, CardContent, CircularProgress, Grid, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { useGetVisitorsQuery } from '../../api/visitorApi';

const StatCard: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <Card>
    <CardContent>
      <Typography color="text.secondary" variant="body2">{label}</Typography>
      <Typography variant="h4" sx={{ mt: 1 }}>{value}</Typography>
    </CardContent>
  </Card>
);

export const DashboardPage: React.FC = () => (
  <Box>
    <Typography variant="h4" gutterBottom>Dashboard</Typography>
    <Typography color="text.secondary" sx={{ mb: 3 }}>Welcome to the Visitor Management System.</Typography>
    <Grid container spacing={2}>
      <Grid item xs={12} sm={6} md={3}><StatCard label="Visitors today" value="0" /></Grid>
      <Grid item xs={12} sm={6} md={3}><StatCard label="Pending approvals" value="0" /></Grid>
      <Grid item xs={12} sm={6} md={3}><StatCard label="Checked in" value="0" /></Grid>
      <Grid item xs={12} sm={6} md={3}><StatCard label="System status" value="Online" /></Grid>
    </Grid>
  </Box>
);

export const VisitorsPage: React.FC = () => {
  const { data, isLoading, isError } = useGetVisitorsQuery({});
  const visitors = Array.isArray(data?.data) ? data.data : [];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Visitors</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>View visitors registered in the system.</Typography>
      {isLoading && <CircularProgress size={28} />}
      {isError && <Alert severity="error">Unable to load visitors.</Alert>}
      {!isLoading && !isError && (
        <TableContainer component={Paper}>
          <Table>
            <TableHead><TableRow><TableCell>Name</TableCell><TableCell>Email</TableCell><TableCell>Company</TableCell><TableCell>Status</TableCell></TableRow></TableHead>
            <TableBody>
              {visitors.length === 0 ? (
                <TableRow><TableCell colSpan={4} align="center">No visitors found.</TableCell></TableRow>
              ) : visitors.map((visitor: any) => (
                <TableRow key={visitor.id}>
                  <TableCell>{visitor.full_name || `${visitor.first_name || ''} ${visitor.last_name || ''}`}</TableCell>
                  <TableCell>{visitor.email || '—'}</TableCell>
                  <TableCell>{visitor.company || '—'}</TableCell>
                  <TableCell>{visitor.status || 'Registered'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
};

const InfoPage: React.FC<{ title: string; message: string }> = ({ title, message }) => (
  <Box>
    <Typography variant="h4" gutterBottom>{title}</Typography>
    <Paper sx={{ p: 3 }}>
      <Typography>{message}</Typography>
    </Paper>
  </Box>
);

export const ApprovalsPage: React.FC = () => <InfoPage title="Approvals" message="No approval requests are awaiting action." />;
export const ReportsPage: React.FC = () => <InfoPage title="Reports" message="Reports will appear here once visitor activity is available." />;
