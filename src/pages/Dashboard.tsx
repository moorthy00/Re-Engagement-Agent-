import { useState, useEffect } from "react";
import { collection, query, getDocs, onSnapshot, orderBy, limit } from "firebase/firestore";
import { db } from "../firebase";
import { SegmentChart } from "../components/SegmentChart";
import { AgentFeed } from "../components/AgentFeed";

export const Dashboard = () => {
  const [stats, setStats] = useState({
    totalCustomers: 0,
    campaignsSent: 0,
    openRate: 0,
  });
  const [segmentData, setSegmentData] = useState<{ name: string; value: number }[]>([]);
  const [isAgentRunning, setIsAgentRunning] = useState(false);
  const [agentRunResult, setAgentRunResult] = useState<any>(null);

  useEffect(() => {
    // Fetch initial stats
    const fetchStats = async () => {
      const customersSnap = await getDocs(collection(db, "customers"));
      const campaignsSnap = await getDocs(collection(db, "campaigns"));
      
      const segments: Record<string, number> = {};
      customersSnap.forEach(doc => {
        const seg = doc.data().segment || "unknown";
        segments[seg] = (segments[seg] || 0) + 1;
      });
      
      setSegmentData(Object.entries(segments).map(([name, value]) => ({ name, value })));
      
      let totalSent = 0;
      let totalOpens = 0;
      
      campaignsSnap.forEach(doc => {
        totalSent += doc.data().totalSent || 0;
        totalOpens += doc.data().openCount || 0;
      });

      setStats({
        totalCustomers: customersSnap.size,
        campaignsSent: totalSent,
        openRate: totalSent > 0 ? Math.round((totalOpens / totalSent) * 100) : 0,
      });
    };

    fetchStats();

    // Listen for campaign updates
    const q = query(collection(db, "campaigns"), orderBy("createdAt", "desc"), limit(10));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      let totalSent = 0;
      let totalOpens = 0;
      snapshot.forEach(doc => {
        totalSent += doc.data().totalSent || 0;
        totalOpens += doc.data().openCount || 0;
      });
      
      setStats(prev => ({
        ...prev,
        campaignsSent: totalSent > prev.campaignsSent ? totalSent : prev.campaignsSent, // Simple aggregation for demo
      }));
    });

    return () => unsubscribe();
  }, []);

  const handleRunAgent = async () => {
    try {
      setIsAgentRunning(true);
      setAgentRunResult(null);
      const res = await fetch('/.netlify/functions/runAgent', { method: 'POST' });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Agent run failed");
      setAgentRunResult(result.result);
    } catch (error: any) {
      console.error("Agent failed:", error);
      setAgentRunResult({ error: error.message || "Agent run failed. Check console." });
    } finally {
      setIsAgentRunning(false);
    }
  };

  const handleSeed = async () => {
    try {
      const res = await fetch('/.netlify/functions/seedCustomers', { method: 'POST' });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Seeding failed");
      alert("Seeded customers successfully. Refreshing...");
      window.location.reload();
    } catch (error: any) {
      console.error("Seeding failed:", error);
      alert(`Seeding failed: ${error.message}`);
    }
  };

  const handleSimulate = async () => {
    try {
      // For Netlify, we can add this function later, or ignore for now.
      alert("Simulate not yet migrated to Netlify.");
    } catch (error) {
      console.error("Simulate failed:", error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Overview of your AI Re-engagement Agent</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={handleSeed}
            className="px-4 py-2 bg-secondary text-secondary-foreground rounded-lg font-medium hover:bg-secondary/80 transition-colors"
          >
            Seed Data
          </button>
          <button 
            onClick={handleSimulate}
            className="px-4 py-2 bg-secondary text-secondary-foreground rounded-lg font-medium hover:bg-secondary/80 transition-colors"
          >
            Simulate Opens
          </button>
          <button 
            onClick={handleRunAgent}
            disabled={isAgentRunning}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center gap-2 shadow-sm shadow-primary/20"
          >
            {isAgentRunning ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Running Agent...
              </>
            ) : "Run AI Agent"}
          </button>
        </div>
      </div>

      {agentRunResult && (
        <div className={`p-4 rounded-lg border ${agentRunResult.error ? 'bg-destructive/10 border-destructive text-destructive' : 'bg-green-500/10 border-green-500/20 text-green-700'}`}>
          {agentRunResult.error ? agentRunResult.error : `Success! Processed ${agentRunResult.processed} customers, sent ${agentRunResult.sent} messages, retargeted ${agentRunResult.reTargeted}. Strategy: ${agentRunResult.strategy}`}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card border border-border p-6 rounded-xl shadow-sm">
          <p className="text-sm font-medium text-muted-foreground">Total Customers</p>
          <p className="text-3xl font-bold mt-2 text-foreground">{stats.totalCustomers}</p>
        </div>
        <div className="bg-card border border-border p-6 rounded-xl shadow-sm">
          <p className="text-sm font-medium text-muted-foreground">Messages Sent</p>
          <p className="text-3xl font-bold mt-2 text-foreground">{stats.campaignsSent}</p>
        </div>
        <div className="bg-card border border-border p-6 rounded-xl shadow-sm">
          <p className="text-sm font-medium text-muted-foreground">Average Open Rate</p>
          <p className="text-3xl font-bold mt-2 text-foreground">{stats.openRate}%</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-auto lg:h-[400px]">
        <div className="bg-card border border-border p-6 rounded-xl shadow-sm h-full flex flex-col">
          <h3 className="text-lg font-medium text-foreground mb-4">Customer Segments</h3>
          <div className="flex-1 flex items-center justify-center min-h-[250px]">
            {segmentData.length > 0 ? (
              <SegmentChart data={segmentData} />
            ) : (
              <p className="text-muted-foreground">No data available. Please seed the database.</p>
            )}
          </div>
        </div>
        <div className="h-full">
          <AgentFeed />
        </div>
      </div>
    </div>
  );
};
