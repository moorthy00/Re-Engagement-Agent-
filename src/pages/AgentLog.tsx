import { useState, useEffect } from "react";
import { collection, query, getDocs, orderBy } from "firebase/firestore";
import { db } from "../firebase";

export const AgentLog = () => {
  const [runs, setRuns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRuns = async () => {
      try {
        const q = query(collection(db, "agentRuns"), orderBy("triggeredAt", "desc"));
        const snapshot = await getDocs(q);
        const data: any[] = [];
        snapshot.forEach(doc => {
          data.push({ id: doc.id, ...doc.data() });
        });
        setRuns(data);
      } catch (error) {
        console.error("Error fetching agent runs:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRuns();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Agent Log</h1>
        <p className="text-muted-foreground mt-1">Full history of Agent actions and reasoning</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <svg className="animate-spin h-8 w-8 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
      ) : (
        <div className="space-y-6">
          {runs.map(run => (
            <div key={run.id} className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
              <div className="p-5 border-b border-border bg-muted/30">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-medium text-foreground">Run ID: {run.id}</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {run.triggeredAt?.toDate().toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground uppercase">Processed</p>
                      <p className="font-semibold text-foreground">{run.customersProcessed}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground uppercase">Retargeted</p>
                      <p className="font-semibold text-foreground">{run.reTargetedCount || 0}</p>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                      run.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {run.status}
                    </span>
                  </div>
                </div>
              </div>
              <div className="p-5 space-y-4">
                <div>
                  <h4 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-2">Strategy Selected</h4>
                  <div className="bg-primary/5 border border-primary/20 rounded-lg p-3 text-sm text-foreground">
                    {run.strategy}
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-2">Gemini Reasoning</h4>
                  <div className="bg-muted border border-border rounded-lg p-3 text-sm text-foreground font-mono whitespace-pre-wrap">
                    {run.reasoning}
                  </div>
                </div>
              </div>
            </div>
          ))}
          {runs.length === 0 && (
            <div className="text-center py-12 bg-card border border-border rounded-xl">
              <p className="text-muted-foreground">No agent runs recorded yet.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
