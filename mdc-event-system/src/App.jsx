import { BrowserRouter, Routes, Route } from "react-router-dom";

import HomePage from "./pages/HomePage";
import AdminLogin from "./pages/AdminLogin";
import Dashboard from "./pages/Dashboard";
import EventWorkspace from "./pages/EventWorkspace";
import RegistrationPage from "./pages/RegistrationPage";
import ScannerPage from "./pages/ScannerPage";
import GuestListPage from "./pages/GuestListPage";
import FormBuilderPage from "./pages/FormBuilderPage";
import AnnouncementPage from "./pages/AnnouncementPage";
import CreateEventPage from "./pages/CreateEventPage";
import EditEventPage from "./pages/EditEventPage";
import PublicEventPage from "./pages/PublicEventPage";

import AdminRoute from "./pages/AdminRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* 🌍 PUBLIC ROUTES */}
        <Route path="/" element={<HomePage />} />

        <Route path="/event/:eventId" element={<PublicEventPage />} />

        <Route path="/register/:eventId" element={<RegistrationPage />} />

        {/* 🔐 ADMIN LOGIN */}
        <Route path="/admin" element={<AdminLogin />} />

        {/* 🔐 ADMIN DASHBOARD */}
        <Route
          path="/dashboard"
          element={
            <AdminRoute>
              <Dashboard />
            </AdminRoute>
          }
        />

        {/* 🔐 ADMIN EVENT WORKSPACE */}
        <Route
          path="/admin/event/:eventId"
          element={
            <AdminRoute>
              <EventWorkspace />
            </AdminRoute>
          }
        />

        <Route
          path="/scanner/:eventId"
          element={
            <AdminRoute>
              <ScannerPage />
            </AdminRoute>
          }
        />

        <Route
          path="/guests/:eventId"
          element={
            <AdminRoute>
              <GuestListPage />
            </AdminRoute>
          }
        />

        <Route
          path="/form-builder/:eventId"
          element={
            <AdminRoute>
              <FormBuilderPage />
            </AdminRoute>
          }
        />

        <Route
          path="/announcements/:eventId"
          element={
            <AdminRoute>
              <AnnouncementPage />
            </AdminRoute>
          }
        />

        <Route
          path="/create-event"
          element={
            <AdminRoute>
              <CreateEventPage />
            </AdminRoute>
          }
        />

        <Route
          path="/edit-event/:eventId"
          element={
            <AdminRoute>
              <EditEventPage />
            </AdminRoute>
          }
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;