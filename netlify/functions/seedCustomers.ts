import type { Config, Context } from "@netlify/functions";
import { getDb } from "./admin";

export default async (req: Request, context: Context) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405 });
  }

  try {
    const db = getDb();
    const customersRef = db.collection("customers");

    // Check if already seeded
    const snapshot = await customersRef.limit(1).get();
    if (!snapshot.empty) {
      return new Response(JSON.stringify({ result: { message: "Customers already seeded." } }), {
        headers: { "Content-Type": "application/json" }
      });
    }

    const segments = ["dormant", "loyal", "at-risk", "VIP"];
    const names = [
      "Aarav", "Vivaan", "Aditya", "Vihaan", "Arjun", "Sai", "Rayaan", "Ayaan", "Krishna", "Ishaan",
      "Shaurya", "Atharv", "Aarush", "Kabir", "Rudra", "Dhruv", "Ananya", "Aadhya", "Diya", "Kashvi",
      "Saanvi", "Pari", "Navya", "Riya", "Avni", "Zara", "Mahi", "Prisha", "Sara", "Myra",
      "Kavya", "Kyra", "Aaliyah", "Anika", "Shanaya", "Ira", "Rohan", "Rahul", "Karan", "Vikas",
      "Amit", "Sumit", "Raj", "Neha", "Pooja", "Sneha", "Kriti", "Shruti", "Ritu", "Preeti"
    ];

    const batch = db.batch();
    let seededCount = 0;

    for (let i = 0; i < 50; i++) {
      const segment = segments[Math.floor(Math.random() * segments.length)];
      const name = names[i];
      
      // Generate random purchase dates based on segment
      const now = new Date();
      let daysAgo = 0;
      
      if (segment === "VIP" || segment === "loyal") {
        daysAgo = Math.floor(Math.random() * 20); // 0-20 days ago
      } else if (segment === "at-risk") {
        daysAgo = 21 + Math.floor(Math.random() * 10); // 21-30 days ago
      } else {
        // dormant
        daysAgo = 31 + Math.floor(Math.random() * 100); // 31-130 days ago
      }
      
      const lastPurchaseDate = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
      
      // Spend between ₹500 - ₹50,000
      let totalSpend = 500 + Math.floor(Math.random() * 49500);
      if (segment === "VIP") totalSpend += 20000;
      
      const docRef = customersRef.doc(`cust_${i}`);
      batch.set(docRef, {
        name,
        email: `${name.toLowerCase()}${i}@example.com`,
        phone: `+9198${Math.floor(10000000 + Math.random() * 90000000)}`,
        totalSpend,
        lastPurchaseDate: lastPurchaseDate,
        purchaseCount: 1 + Math.floor(Math.random() * 20),
        segment,
        createdAt: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000) // 6 months ago
      });
      seededCount++;
    }

    await batch.commit();
    return new Response(JSON.stringify({ result: { message: `Seeded ${seededCount} customers successfully.` } }), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
};
