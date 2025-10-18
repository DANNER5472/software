// 📁 src/App.jsx

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { UserProvider } from './context/UserContext';
import { SocketProvider } from './context/SocketContext';
import { EventProvider } from './context/EventContext';
import { VideoProvider } from './context/VideoContext';
import { CalendarProvider } from './context/CalendarContext';

import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import EventsPage from './pages/EventsPage';
import CalendarPage from './pages/CalendarPage';
import ReportsPage from './pages/ReportsPage';
import UsersPage from './pages/UsersPage';
import ReunionesPage from './pages/ReunionesPage';

import Layout from './components/layout/Layout';
import PrivateRoute from './components/auth/PrivateRoute';
import RoleRoute from './components/auth/RoleRoute';

function App() {
  return (
    <Router
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <UserProvider>
        <AuthProvider>
          <SocketProvider>
            <EventProvider>
              <VideoProvider>
                <CalendarProvider>
                  <Routes>
                    <Route path="/login" element={<LoginPage />} />
                    
                    <Route element={<PrivateRoute><Layout /></PrivateRoute>}>
                      <Route path="/dashboard" element={<DashboardPage />} />
                      
                      <Route 
                        path="/events" 
                        element={
                          <RoleRoute allowedRoles={['administrador', 'editor']}>
                            <EventsPage />
                          </RoleRoute>
                        } 
                      />
                      
                      <Route 
                        path="/calendar" 
                        element={
                          <RoleRoute allowedRoles={['administrador', 'editor', 'camarografo']}>
                            <CalendarPage />
                          </RoleRoute>
                        } 
                      />
                      
                      <Route 
                        path="/users" 
                        element={
                          <RoleRoute allowedRoles={['administrador']}>
                            <UsersPage />
                          </RoleRoute>
                        } 
                      />
                      
                      <Route 
                        path="/reports" 
                        element={
                          <RoleRoute allowedRoles={['administrador']}>
                            <ReportsPage />
                          </RoleRoute>
                        } 
                      />

                      <Route 
                        path="/reuniones" 
                        element={
                          <RoleRoute allowedRoles={['administrador']}>
                            <ReunionesPage />
                          </RoleRoute>
                        } 
                      />
                    </Route>
                    
                    <Route path="/" element={<Navigate to="/dashboard" replace />} />
                    <Route path="*" element={<Navigate to="/dashboard" replace />} />
                  </Routes>
                </CalendarProvider>
              </VideoProvider>
            </EventProvider>
          </SocketProvider>
        </AuthProvider>
      </UserProvider>
    </Router>
  );
}

export default App;