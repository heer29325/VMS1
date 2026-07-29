import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LoginPage } from './pages/login/LoginPage';
import { RegisterForm } from './pages/visitor/RegisterForm';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { Dashboard } from './pages/admin/Dashboard';
import { Approvals } from './pages/approver/Approvals';
import { Visitors } from './pages/reception/Visitors';
import { Reports } from './pages/admin/Reports';
import { useSelector } from 'react-redux';
import { RootState } from './store';

const App: React.FC = () => {
  const accessToken = useSelector((state: RootState) => state.auth.accessToken);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterForm />} />
        <Route path="/" element={accessToken ? <DashboardLayout /> : <Navigate to="/login" />}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="visitors" element={<Visitors />} />
          <Route path="approvals" element={<Approvals />} />
          <Route path="reports" element={<Reports />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;