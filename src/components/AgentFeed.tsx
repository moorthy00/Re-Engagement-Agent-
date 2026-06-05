import { useEffect, useState } from "react";
import { collection, query, orderBy, limit, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";

export const AgentFeed = () => {
  const [logs, setLogs] = useState<any[]>([]);

  useEffect(() => {
    const q = query(
      collection(db, "campaignLogs"),
      orderBy("sentAt", "desc"),
      limit(10)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const logsData: any[] = [];
      snapshot.forEach((doc) => logsData.push({ id: doc.id, ...doc.data() }));
      setLogs(logsData);
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden h-full">
      <div className="px-4 py-5 border-b border-border">
        <h3 className="text-lg font-medium leading-6 text-foreground">Live Agent Feed</h3>
      </div>
      <ul className="divide-y divide-border overflow-y-auto max-h-96">
        {logs.map((log) => (
          <li key={log.id} className="p-4 hover:bg-muted/50 transition-colors">
            <div className="flex space-x-3">
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium">Customer {log.customerId}</h3>
                  <p className="text-sm text-muted-foreground">
                    {log.sentAt?.toDate().toLocaleTimeString()}
                  </p>
                </div>
                <p className="text-sm text-muted-foreground">
                  Subject: {log.message?.subject}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${log.opened ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                    {log.opened ? "Opened" : "Sent"}
                  </span>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    Tone: {log.message?.tone}
                  </span>
                </div>
              </div>
            </div>
          </li>
        ))}
        {logs.length === 0 && (
          <li className="p-4 text-sm text-muted-foreground text-center">
            No agent activity yet.
          </li>
        )}
      </ul>
    </div>
  );
};
