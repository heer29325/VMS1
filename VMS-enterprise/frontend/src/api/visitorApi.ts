import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { RootState } from '../store';

export const visitorApi = createApi({
  reducerPath: 'visitorApi',
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.REACT_APP_API_URL || 'http://localhost:8081/api/v1',
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.accessToken;
      if (token) headers.set('Authorization', `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: ['Visitor', 'Appointment', 'Dashboard', 'Approval'],
  endpoints: (builder) => ({
    getVisitors: builder.query({
      query: (params) => ({ url: '/visitors', params }),
      providesTags: ['Visitor'],
    }),
    createVisitor: builder.mutation({
      query: (body) => ({ url: '/visitors', method: 'POST', body }),
      invalidatesTags: ['Visitor'],
    }),
    getAppointments: builder.query({
      query: (params) => ({ url: '/appointments', params }),
      providesTags: ['Appointment'],
    }),
    getAppointment: builder.query({
      query: (id) => `/appointments/${id}`,
      providesTags: (result, error, id) => [{ type: 'Appointment', id }],
    }),
    approveAppointment: builder.mutation({
      query: ({ id, comments }) => ({
        url: `/appointments/${id}/approve`,
        method: 'POST',
        body: { comments },
      }),
      invalidatesTags: ['Appointment', 'Approval', 'Dashboard'],
    }),
    rejectAppointment: builder.mutation({
      query: ({ id, comments }) => ({
        url: `/appointments/${id}/reject`,
        method: 'POST',
        body: { comments },
      }),
      invalidatesTags: ['Appointment', 'Approval', 'Dashboard'],
    }),
    checkIn: builder.mutation({
      query: (id) => ({
        url: `/appointments/${id}/checkin`,
        method: 'POST',
      }),
      invalidatesTags: ['Appointment', 'Dashboard'],
    }),
    checkOut: builder.mutation({
      query: (id) => ({
        url: `/appointments/${id}/checkout`,
        method: 'POST',
      }),
      invalidatesTags: ['Appointment', 'Dashboard'],
    }),
    // 👇 Dashboard endpoint with NO parameters
    getDashboardStats: builder.query({
      query: () => '/admin/dashboard/stats',
      providesTags: ['Dashboard'],
    }),
    // 👇 Reports endpoint with parameters
    getReport: builder.query({
      query: ({ type, from, to, format }) => ({
        url: `/reports/${type}`,
        params: { from, to, format },
      }),
    }),
  }),
});

export const {
  useGetVisitorsQuery,
  useCreateVisitorMutation,
  useGetAppointmentsQuery,
  useGetAppointmentQuery,
  useApproveAppointmentMutation,
  useRejectAppointmentMutation,
  useCheckInMutation,
  useCheckOutMutation,
  useGetDashboardStatsQuery,
  useGetReportQuery,
} = visitorApi;