
import { GoogleGenAI, Type } from "@google/genai";
import { Bug, BugStatus, BugPriority, Lead } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Search grounding is used here to find local leads. 
// Note: Per guidelines, response.text might not be valid JSON when using googleSearch.
export const findLeadsViaSearch = async (category: string, location: string) => {
  const model = "gemini-3-pro-preview";
  const prompt = `Perform an deep business intelligence extraction for local leads.
  Niche: "${category}"
  Location: "${location}"
  
  For each business, extract the following granular details:
  - Company Name, Website, Address, Email, Phone.
  - Ratings & Review Count.
  - Business Status: Is it permanently closed?
  - GMB Claim Status: Is their Google profile claimed?
  - Technical Website Audit: 
    - Does it have a proper <title>?
    - Does it have meta keywords?
    - Does it have meta descriptions?
    - Does it have contact pages?
    - Does it list emails/phones on the site?
    - Does it have Ad Pixels (Facebook Pixel, Google Tag)?
  - Social Presence: Extract profile links for Facebook, Instagram, Twitter, LinkedIn, Youtube if found.
  - 3 Growth Recommendations.
  
  Return ONLY a valid JSON array of objects.`;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              company: { type: Type.STRING },
              website: { type: Type.STRING },
              address: { type: Type.STRING },
              email: { type: Type.STRING },
              phone: { type: Type.STRING },
              rating: { type: Type.NUMBER },
              reviewCount: { type: Type.INTEGER },
              isClaimed: { type: Type.BOOLEAN },
              isClosed: { type: Type.BOOLEAN },
              hasTitle: { type: Type.BOOLEAN },
              hasMetaKeywords: { type: Type.BOOLEAN },
              hasMetaDescription: { type: Type.BOOLEAN },
              hasContactPages: { type: Type.BOOLEAN },
              hasEmails: { type: Type.BOOLEAN },
              hasPhones: { type: Type.BOOLEAN },
              hasAdPixels: { type: Type.BOOLEAN },
              facebook: { type: Type.STRING },
              instagram: { type: Type.STRING },
              twitter: { type: Type.STRING },
              linkedin: { type: Type.STRING },
              youtube: { type: Type.STRING },
              recommendations: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING }
              }
            },
            required: ["company"],
          },
        },
      },
    });

    const results = JSON.parse(response.text || "[]");
    return { results };
  } catch (error) {
    console.error("Lead Generation Error:", error);
    return { results: [] };
  }
};

// Added missing deepAuditBusiness export to fix compilation error in AutomationDashboard.tsx
export const deepAuditBusiness = async (lead: Lead) => {
  const model = "gemini-3-flash-preview";
  const prompt = `Perform a deep digital presence audit for the following business:
  Company: ${lead.company}
  Website: ${lead.website || 'N/A'}
  Address: ${lead.address}

  Analyze their digital presence and provide scores and specific technical feedback.
  Return ONLY a valid JSON object.`;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            seoScore: { type: Type.NUMBER },
            gmbScore: { type: Type.NUMBER },
            isClaimed: { type: Type.BOOLEAN },
            recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
            vulnerabilities: { type: Type.ARRAY, items: { type: Type.STRING } },
            socialLinks: {
              type: Type.OBJECT,
              properties: {
                facebook: { type: Type.STRING },
                instagram: { type: Type.STRING },
                twitter: { type: Type.STRING },
                linkedin: { type: Type.STRING },
                youtube: { type: Type.STRING },
              }
            }
          },
          required: ["seoScore", "gmbScore", "isClaimed", "recommendations", "vulnerabilities"],
        }
      }
    });

    return JSON.parse(response.text || "null");
  } catch (error) {
    console.error("Deep Audit Error:", error);
    return null;
  }
};

export const generateEmailTemplate = async (lead: Lead, serviceType: string, tone: string) => {
  const model = "gemini-3-flash-preview";
  const auditData = lead.audit;
  
  const prompt = `Write a professional cold email for a business owner.
  Business: ${lead.company}
  Service I am offering: ${serviceType}
  Tone: ${tone}
  
  Data found from our audit:
  - GMB Claimed: ${auditData?.isClaimed ? 'Yes' : 'No'}
  - SEO Score: ${auditData?.seoScore}/100
  - Weaknesses: ${auditData?.recommendations.join(", ")}
  
  The email should be persuasive, highlighting one or two specific issues found in their digital presence (based on the audit) and offering a free consultation or a specific solution. 
  The email should be concise and end with a clear Call to Action.
  Return JSON with 'subject' and 'body' fields.`;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            subject: { type: Type.STRING },
            body: { type: Type.STRING },
          },
          required: ["subject", "body"],
        },
      },
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error("AI Writer Error:", error);
    return { subject: "Improve your business digital presence", body: "I found some issues with your online profile..." };
  }
};

export const checkDuplicatesAndAnalyze = async (
  newBug: Partial<Bug>,
  existingBugs: Bug[]
) => {
  const model = "gemini-3-flash-preview";
  const existingSummaries = existingBugs
    .map(b => `ID: ${b.id}, Title: ${b.title}`)
    .join("\n");

  const prompt = `Analyze: Title: ${newBug.title}, Desc: ${newBug.description}. Compare with existing: ${existingSummaries}`;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            likelyDuplicates: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestedResolution: { type: Type.STRING },
            reasoning: { type: Type.STRING },
          },
          required: ["likelyDuplicates", "suggestedResolution", "reasoning"],
        },
      },
    });
    return JSON.parse(response.text);
  } catch (error) {
    return null;
  }
};

export const generateBugSummary = async (bug: Bug) => {
  const model = "gemini-3-flash-preview";
  const prompt = `Summarize: ${bug.title} | ${bug.description} | Status: ${bug.status}`;
  try {
    const response = await ai.models.generateContent({ model, contents: prompt });
    return response.text;
  } catch (error) {
    return "Summary failed.";
  }
};
