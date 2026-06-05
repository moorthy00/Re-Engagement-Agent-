import type { Config, Context } from "@netlify/functions";
import { getDb } from "./admin";
import { FieldValue } from "firebase-admin/firestore";
import { getStrategy, generateMessage } from "./gemini";

// Helper function for delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export default async (req: Request, context: Context) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405 });
  }

  try {
    const db = getDb();
    
    // 1. OBSERVE: Find dormant customers (lastPurchaseDate < 30 days ago)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const customersSnapshot = await db.collection("customers")
      .where("lastPurchaseDate", "<", thirtyDaysAgo)
      .get();
      
    if (customersSnapshot.empty) {
      return new Response(JSON.stringify({ result: { status: "success", message: "No dormant customers found." } }), {
        headers: { "Content-Type": "application/json" }
      });
    }
    
    const customers: any[] = [];
    const segmentsMap: Record<string, number> = {};
    
    customersSnapshot.forEach(doc => {
      const data = doc.data();
      customers.push({ id: doc.id, ...data });
      
      const segment = data.segment || "unknown";
      segmentsMap[segment] = (segmentsMap[segment] || 0) + 1;
    });

    // Create a new campaign
    const campaignRef = db.collection("campaigns").doc();
    await campaignRef.set({
      name: `Re-engagement Run ${new Date().toISOString()}`,
      segmentTarget: Object.keys(segmentsMap).join(", "),
      status: "running",
      createdAt: FieldValue.serverTimestamp(),
      totalSent: 0,
      openCount: 0,
      reTargetCount: 0
    });

    // 2. PLAN: Call Gemini with segment summary
    const strategyData = await getStrategy(segmentsMap);
    
    const agentRunRef = db.collection("agentRuns").doc();
    const agentRunData: any = {
      triggeredAt: FieldValue.serverTimestamp(),
      status: "in-progress",
      strategy: strategyData.strategy || "Unknown Strategy",
      reasoning: strategyData.reasoning || "Unknown Reasoning",
      customersProcessed: customers.length,
      decisions: []
    };
    await agentRunRef.set(agentRunData);

    // 3. ACT: Process each customer
    let totalSent = 0;
    const decisions: any[] = [];
    
    for (const customer of customers) {
      // Rate limit: 4 seconds between requests to avoid Gemini Free Tier limits
      await delay(4000);
      
      const messageData = await generateMessage(customer);
      
      // Save to campaignLogs
      const logRef = db.collection("campaignLogs").doc();
      await logRef.set({
        customerId: customer.id,
        campaignId: campaignRef.id,
        channel: "email_sms",
        message: messageData,
        status: "sent",
        sentAt: FieldValue.serverTimestamp(),
        opened: false,
        reTargeted: false
      });
      
      totalSent++;
      decisions.push({
        customerId: customer.id,
        action: "Message Generated",
        tone: messageData.tone || "standard"
      });
      
      // Update progress
      await campaignRef.update({
        totalSent: FieldValue.increment(1)
      });
    }

    // 4. REFLECT: Check old campaignLogs where opened == false and not retargeted yet
    const unopenSnapshot = await db.collection("campaignLogs")
      .where("opened", "==", false)
      .where("reTargeted", "==", false)
      .where("sentAt", "<", new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)) // Sent more than 3 days ago
      .limit(50) // process in batches
      .get();
      
    let reTargetedCount = 0;
    const batch = db.batch();
    
    unopenSnapshot.forEach(doc => {
      // Mark for retargeting
      batch.update(doc.ref, { reTargeted: true });
      
      // In a real app, this would queue another follow-up task
      decisions.push({
        logId: doc.id,
        action: "Marked for Retargeting",
        reason: "Not opened after 3 days"
      });
      
      reTargetedCount++;
    });
    
    if (reTargetedCount > 0) {
      await batch.commit();
    }

    // Finalize agent run
    await agentRunRef.update({
      status: "completed",
      decisions,
      reTargetedCount
    });
    
    await campaignRef.update({
      status: "completed",
      reTargetCount: reTargetedCount
    });

    return new Response(JSON.stringify({ 
      result: {
        status: "success", 
        processed: customers.length, 
        sent: totalSent, 
        reTargeted: reTargetedCount,
        strategy: strategyData.strategy
      }
    }), {
      headers: { "Content-Type": "application/json" }
    });

  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
};
