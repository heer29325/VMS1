import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Alert,
} from '@mui/material';
import { Download } from '@mui/icons-material';
import { useGetReportQuery } from '../../api/visitorApi';

export const Reports: React.FC = () => {
  const [type, setType] = useState('visitors');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [format, setFormat] = useState('pdf');
  const [trigger, setTrigger] = useState(false);

  const { data, isLoading, error } = useGetReportQuery(
    { type, from, to, format },
    { skip: !trigger }
  );

  const handleGenerate = () => {
    if (!from || !to) {
      alert('Please select both start and end dates.');
      return;
    }
    setTrigger(true);
  };

  const handleDownload = () => {
    if (data?.data?.url) {
      window.open(data.data.url, '_blank');
    } else if (data?.data) {
      // If the backend returns the file as blob, you can create a download link
      // For now, just alert
      alert('Download would start (backend should return a file URL or blob)');
    }
    setTrigger(false);
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Reports</Typography>
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Report Type</InputLabel>
                <Select value={type} onChange={(e) => setType(e.target.value)} label="Report Type">
                  <MenuItem value="visitors">Visitors</MenuItem>
                  <MenuItem value="contractors">Contractors</MenuItem>
                  <MenuItem value="departments">Departments</MenuItem>
                  <MenuItem value="audit">Audit Log</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                label="From Date"
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                label="To Date"
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Format</InputLabel>
                <Select value={format} onChange={(e) => setFormat(e.target.value)} label="Format">
                  <MenuItem value="pdf">PDF</MenuItem>
                  <MenuItem value="excel">Excel</MenuItem>
                  <MenuItem value="csv">CSV</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
          <Button
            variant="contained"
            startIcon={<Download />}
            onClick={handleGenerate}
            sx={{ mt: 2 }}
            disabled={isLoading}
          >
            {isLoading ? <CircularProgress size={24} /> : 'Generate Report'}
          </Button>
        </CardContent>
      </Card>

      {error && <Alert severity="error">Failed to generate report</Alert>}
      {data && data.data && (
        <Card>
          <CardContent>
            <Typography variant="h6">Report Ready</Typography>
            <Typography>Report generated successfully.</Typography>
            <Button variant="outlined" onClick={handleDownload} sx={{ mt: 2 }}>
              Download {format.toUpperCase()}
            </Button>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};