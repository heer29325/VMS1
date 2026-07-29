import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import {
  TextField,
  Button,
  Paper,
  Typography,
  Box,
  Alert,
  Link,
} from '@mui/material';
import { login, verifyMfa } from '../../store/authSlice';
import { AppDispatch } from '../../store';

export const LoginPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const [step, setStep] = useState<'login' | 'mfa'>('login');
  const [tempToken, setTempToken] = useState('');
  const [error, setError] = useState('');
  const { control, handleSubmit } = useForm();

  const onLogin = async (data: any) => {
    setError('');
    const result = await dispatch(login(data));
    if (result.payload?.mfaRequired) {
      setTempToken(result.payload.tempToken);
      setStep('mfa');
    } else if (login.fulfilled.match(result)) {
      navigate('/dashboard');
    } else if (login.rejected.match(result)) {
      setError(typeof result.payload === 'string' ? result.payload : 'Login failed. Check the credentials and ensure the backend and database are running.');
    }
  };

  const onVerifyOtp = async (data: any) => {
    await dispatch(verifyMfa({ tempToken, otp: data.otp }));
  };

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
      <Paper sx={{ p: 4, maxWidth: 400, width: '100%' }}>
        <Typography variant="h5" align="center" gutterBottom>
          Enterprise VMS Login
        </Typography>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {step === 'login' ? (
          <form onSubmit={handleSubmit(onLogin)}>
            <Controller
              name="email"
              control={control}
              defaultValue=""
              rules={{ required: true }}
              render={({ field }) => <TextField {...field} label="Email" fullWidth margin="normal" />}
            />
            <Controller
              name="password"
              control={control}
              defaultValue=""
              rules={{ required: true }}
              render={({ field }) => <TextField {...field} type="password" label="Password" fullWidth margin="normal" />}
            />
            <Button type="submit" variant="contained" fullWidth sx={{ mt: 2 }}>
              Login
            </Button>
          </form>
        ) : (
          <form onSubmit={handleSubmit(onVerifyOtp)}>
            <Alert severity="info" sx={{ mb: 2 }}>Enter OTP sent to your mobile/email</Alert>
            <Controller
              name="otp"
              control={control}
              defaultValue=""
              rules={{ required: true, minLength: 6 }}
              render={({ field }) => <TextField {...field} label="OTP" fullWidth margin="normal" />}
            />
            <Button type="submit" variant="contained" fullWidth sx={{ mt: 2 }}>
              Verify OTP
            </Button>
          </form>
        )}
        <Box sx={{ mt: 2, textAlign: 'center' }}>
          <Typography variant="body2">
            Don't have an account? <Link href="/register">Register here</Link>
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
};