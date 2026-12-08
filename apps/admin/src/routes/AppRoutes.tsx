import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "../pages/Login";
import Dashboard from "../pages/Dashboard";
import Emergencies from "../pages/Emergencies";
import Responders from "../pages/Responders";
import Notifications from "../pages/Notifications";
import Timeline from "../pages/Timeline";
import AppLayout from "../components/layout/AppLayout";
import ProtectedRoute from "./ProtectedRoute";
import ResponderLayout from "../components/responder/ResponderLayout";
import ResponderDashboard from "../pages/responder/ResponderDashboard";
import MyEmergencies from "../pages/responder/MyEmergencies";
import ResponderProfile from "../pages/responder/ResponderProfile";
import ResponderApplications from "../pages/ResponderApplications";
import CitizenLayout from "../components/citizen/CitizenLayout";
import CitizenDashboard from "../pages/citizen/CitizenDashboard";
import CitizenReport from "../pages/citizen/CitizenReport";
import CitizenEmergencies from "../pages/citizen/CitizenEmergencies";
import CitizenEmergencyDetails from "../pages/citizen/CitizenEmergencyDetails";
import ResponderApplication from "../pages/citizen/ResponderApplication";
import Register from "../pages/Register";

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/emergencies" element={<Emergencies />} />
            <Route path="/responders" element={<Responders />} />
            <Route path="/responder-applications" element={<ResponderApplications />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/timeline" element={<Timeline />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute allowedRoles={["responder"]} />}>
          <Route element={<ResponderLayout />}>
            <Route path="/responder" element={<ResponderDashboard />} />
            <Route path="/responder/emergencies" element={<MyEmergencies />} />
            <Route path="/responder/profile" element={<ResponderProfile />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute allowedRoles={["citizen"]} />}>
          <Route element={<CitizenLayout />}>
            <Route path="/citizen" element={<CitizenDashboard />} />
            <Route path="/citizen/report" element={<CitizenReport />} />
            <Route path="/citizen/emergencies" element={<CitizenEmergencies />} />
            <Route path="/citizen/emergencies/:id" element={<CitizenEmergencyDetails />} />
            <Route path="/citizen/apply-responder" element={<ResponderApplication />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
