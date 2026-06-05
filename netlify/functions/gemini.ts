import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize Gemini API
// It uses process.env.GEMINI_API_KEY from Firebase environment secrets
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "DUMMY_KEY");
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

/**
 * Call 1 - Strategy Planning
 * Returns a JSON object: { strategy, reasoning, priority_segments }
 */
export const getStrategy = async (segmentSummary: any) => {
  try {
    const prompt = `You are a retail CRM strategist. Given these dormant 
customer segments: ${JSON.stringify(segmentSummary)}, decide the best re-engagement strategy. 
Reply ONLY in JSON format like this: 
{ 
  "strategy": "Your strategy title here", 
  "reasoning": "Your detailed reasoning here", 
  "priority_segments": ["segment1", "segment2"] 
}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Clean up markdown formatting if Gemini included it
    const cleanText = text.replace(/```json/g, "").replace(/```/g, "").trim();
    return JSON.parse(cleanText);
  } catch (error) {
    console.error("Gemini Strategy Error:", error);
    // Fallback rule-based strategy
    return {
      strategy: "Rule-Based Discount Strategy",
      reasoning: "Gemini API failed or unavailable. Falling back to default discount rules based on spend.",
      priority_segments: ["dormant", "at-risk"]
    };
  }
};

/**
 * Call 2 - Message Generation (per customer)
 * Returns a JSON object: { subject, emailBody, smsText, tone }
 */
export const generateMessage = async (customer: any) => {
  try {
    const prompt = `You are a retail marketing copywriter. Write a short 
personalized re-engagement message for this customer: ${JSON.stringify(customer)}.
Reply ONLY in JSON format like this: 
{ 
  "subject": "Email subject here", 
  "emailBody": "Full email text here", 
  "smsText": "Short SMS text here", 
  "tone": "Tone used (e.g. urgent, friendly, exclusive)" 
}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Clean up markdown formatting if Gemini included it
    const cleanText = text.replace(/```json/g, "").replace(/```/g, "").trim();
    return JSON.parse(cleanText);
  } catch (error) {
    console.error("Gemini Message Error for customer " + customer.id + ":", error);
    // Fallback rule-based message
    return {
      subject: `We miss you, ${customer.name}!`,
      emailBody: `Hi ${customer.name},\n\nIt's been a while since your last purchase. We wanted to offer you a special 10% discount on your next visit to thank you for your previous purchases.\n\nBest,\nThe Retail Team`,
      smsText: `Hi ${customer.name}, we miss you! Enjoy 10% off your next purchase with us.`,
      tone: "friendly"
    };
  }
};
