import { createTheme } from '@mui/material/styles';
export const getTheme = (mode: 'light' | 'dark') =>
  createTheme({
    palette: {
      mode,
      primary: { main: '#2563eb' },
      secondary: { main: '#7c3aed' },
      background: {
        default: mode === 'light' ? '#f8fafc' : '#0f172a',
        paper: mode === 'light' ? 'rgba(255,255,255,0.8)' : 'rgba(30,41,59,0.8)',
      },
    },
    typography: {
      fontFamily: '"Inter", "Segoe UI", sans-serif',
    },
    components: {
      MuiCard: {
        styleOverrides: {
          root: {
            backdropFilter: 'blur(10px)',
            backgroundColor: mode === 'light' ? 'rgba(255,255,255,0.7)' : 'rgba(30,41,59,0.7)',
            border: '1px solid rgba(255,255,255,0.2)',
            borderRadius: 16,
            boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
          },
        },
      },
    },
  });