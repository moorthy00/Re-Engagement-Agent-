import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { Dashboard } from "./pages/Dashboard";
import { Customers } from "./pages/Customers";
import { Campaigns } from "./pages/Campaigns";
import { AgentLog } from "./pages/AgentLog";

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/campaigns" element={<Campaigns />} />
            <Route path="/agent" element={<AgentLog />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
