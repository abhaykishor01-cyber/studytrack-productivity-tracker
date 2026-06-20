import { BrowserRouter as Router, Routes, Route } from "react-router";
import { TrackerProvider } from "@/react-app/context/TrackerContext";
import { Navigation } from "@/react-app/components/Navigation";
import Dashboard from "@/react-app/pages/Dashboard";
import DailyTracker from "@/react-app/pages/DailyTracker";
import WeeklySummary from "@/react-app/pages/WeeklySummary";
import ScheduleSetup from "@/react-app/pages/ScheduleSetup";

export default function App() {
  return (
    <TrackerProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Navigation />
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/tracker" element={<DailyTracker />} />
            <Route path="/summary" element={<WeeklySummary />} />
            <Route path="/schedule" element={<ScheduleSetup />} />
          </Routes>
        </div>
      </Router>
    </TrackerProvider>
  );
}
