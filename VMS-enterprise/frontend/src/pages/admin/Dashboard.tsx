import React from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  CircularProgress,
} from '@mui/material';
import {
  People,
  EventNote,
  CheckCircle,
  Cancel,
  TrendingUp,
} from '@mui/icons-material';
import { useGetDashboardStatsQuery } from '../../api/visitorApi';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

export const Dashboard: React.FC = () => {
  // Pass an empty object to satisfy the hook's parameter requirement
  const { data, isLoading, error } = useGetDashboardStatsQuery({});

  if (isLoading) return <CircularProgress />;
  if (error) return <Typography color="error">Failed to load dashboard</Typography>;

  const stats = data?.data || {};

  const cards = [
    {
      title: 'Total Visitors',
      value: stats.totalVisitors || 0,
      icon: <People />,
      color: '#2563eb',
    },
    {
      title: "Today's Visitors",
      value: stats.todayVisitors || 0,
      icon: <EventNote />,
      color: '#16a34a',
    },
    {
      title: 'Pending Approvals',
      value: stats.pendingApprovals || 0,
      icon: <TrendingUp />,
      color: '#eab308',
    },
    {
      title: 'Checked In',
      value: stats.checkedIn || 0,
      icon: <CheckCircle />,
      color: '#8b5cf6',
    },
  ];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>
      <Grid container spacing={3}>
        {cards.map((card) => (
          <Grid item xs={12} sm={6} md={3} key={card.title}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Box
                  display="flex"
                  alignItems="center"
                  justifyContent="space-between"
                >
                  <Typography variant="h6" color="textSecondary">
                    {card.title}
                  </Typography>
                  <Box sx={{ color: card.color }}>{card.icon}</Box>
                </Box>
                <Typography variant="h4" sx={{ mt: 1 }}>
                  {card.value}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Visitor Trends Chart */}
      <Box sx={{ mt: 4 }}>
        <Typography variant="h6" gutterBottom>
          Visitor Trends (Last 7 Days)
        </Typography>
        <Card>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats.trends || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#2563eb" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </Box>

      {/* Visitors by Category */}
      <Box sx={{ mt: 4 }}>
        <Typography variant="h6" gutterBottom>
          Visitors by Category
        </Typography>
        <Card>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={stats.categories || []}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                  label
                >
                  {(stats.categories || []).map((entry: any, index: number) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
};