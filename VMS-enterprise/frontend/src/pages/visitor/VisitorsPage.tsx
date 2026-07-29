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
  TextField,
  Button,
  CircularProgress,
  Alert,
} from '@mui/material';
import { useGetVisitorsQuery } from '../../api/visitorApi';

export const VisitorsPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const { data, isLoading, error } = useGetVisitorsQuery({ name: search });

  if (isLoading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;
  if (error) return <Alert severity="error">Failed to load visitors</Alert>;

  const visitors = data?.data || [];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Visitors</Typography>
      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        <TextField
          label="Search by name or company"
          variant="outlined"
          size="small"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ flexGrow: 1 }}
        />
        <Button variant="contained" color="primary">Add Visitor</Button>
      </Box>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Mobile</TableCell>
              <TableCell>Company</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {visitors.map((visitor: any) => (
              <TableRow key={visitor.id}>
                <TableCell>{`${visitor.first_name} ${visitor.last_name}`}</TableCell>
                <TableCell>{visitor.email}</TableCell>
                <TableCell>{visitor.mobile}</TableCell>
                <TableCell>{visitor.company || '-'}</TableCell>
                <TableCell>{visitor.visitor_category}</TableCell>
                <TableCell>
                  <Chip
                    label={visitor.appointments?.length ? 'Has Appointments' : 'No Appointments'}
                    color={visitor.appointments?.length ? 'primary' : 'default'}
                    size="small"
                  />
                </TableCell>
              </TableRow>
            ))}
            {visitors.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} align="center">No visitors found</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};