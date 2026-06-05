// native fetch used

async function trigger() {
  console.log("Seeding customers...");
  const seedRes = await fetch("http://127.0.0.1:5001/xeno-agent/us-central1/seedCustomers", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data: {} })
  });
  const seedData = await seedRes.json();
  console.log("Seed response:", seedData);

  console.log("Running AI Agent (this will take a few seconds)...");
  const agentRes = await fetch("http://127.0.0.1:5001/xeno-agent/us-central1/runAgent", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data: {} })
  });
  const agentData = await agentRes.json();
  console.log("Agent response:", agentData);
}

trigger().catch(console.error);
