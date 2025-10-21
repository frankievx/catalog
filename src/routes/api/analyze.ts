import { createFileRoute } from "@tanstack/react-router";
import { json } from "@tanstack/react-start";

interface ImageData {
  data: string; // base64 without prefix
  mimeType: string;
}

interface AnalyzeRequest {
  images: ImageData[];
}

export const Route = createFileRoute("/api/analyze")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body: AnalyzeRequest = await request.json();
          const { images } = body;

          if (!images || images.length === 0) {
            return json({ error: "No images provided" }, { status: 400 });
          }

          // Call both AI services in parallel
          const [claudeResult, geminiResult] = await Promise.allSettled([
            analyzeClaude(images),
            analyzeGemini(images),
          ]);

          return json({
            claude:
              claudeResult.status === "fulfilled"
                ? { success: true, data: claudeResult.value }
                : {
                    success: false,
                    error:
                      claudeResult.reason?.message ||
                      "Service temporarily unavailable",
                  },
            gemini:
              geminiResult.status === "fulfilled"
                ? { success: true, data: geminiResult.value }
                : {
                    success: false,
                    error:
                      geminiResult.reason?.message ||
                      "Service temporarily unavailable",
                  },
          });
        } catch (error) {
          console.error("Analyze API error:", error);
          return json(
            { error: "Internal server error" },
            { status: 500 }
          );
        }
      },
    },
  },
});

async function analyzeClaude(images: ImageData[]) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY not configured");
  }

  const imageContent = images.map((img) => ({
    type: "image" as const,
    source: {
      type: "base64" as const,
      media_type: img.mimeType,
      data: img.data,
    },
  }));

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 2048,
      temperature: 0.7,
      messages: [
        {
          role: "user",
          content: [
            ...imageContent,
            {
              type: "text",
              text: getAnalysisPrompt(),
            },
          ],
        },
      ],
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    console.error("Claude API error:", error);
    throw new Error("Claude API request failed");
  }

  const data = await response.json();
  const textContent = data.content[0].text;

  // Extract JSON from response (Claude might wrap it in markdown)
  const jsonMatch = textContent.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("Failed to parse Claude response");
  }

  return JSON.parse(jsonMatch[0]);
}

async function analyzeGemini(images: ImageData[]) {
  const apiKey = process.env.GOOGLE_AI_API_KEY;
  if (!apiKey) {
    throw new Error("GOOGLE_AI_API_KEY not configured");
  }

  const imageParts = images.map((img) => ({
    inlineData: {
      mimeType: img.mimeType,
      data: img.data,
    },
  }));

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              ...imageParts,
              {
                text: getAnalysisPrompt(),
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2048,
        },
      }),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    console.error("Gemini API error:", error);
    throw new Error("Gemini API request failed");
  }

  const data = await response.json();
  const textContent = data.candidates[0].content.parts[0].text;

  // Extract JSON from response
  const jsonMatch = textContent.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("Failed to parse Gemini response");
  }

  return JSON.parse(jsonMatch[0]);
}

function getAnalysisPrompt(): string {
  return `Analyze these images and provide the following information for a marketplace listing:

1. Item Title: A clear, concise title (5-10 words)
2. Suggested Price: Estimated fair market value in USD
3. Category: Facebook Marketplace category (Furniture, Electronics, Clothing, etc.)
4. Condition: New, Like New, Good, or Fair
5. Tags: Relevant keywords (5-10 tags)
6. Description: Compelling listing copy (100-200 words) highlighting key features and condition

Additionally, identify:
- Brand (if visible)
- Model (if identifiable)
- Materials (fabrics, metals, plastics, etc.)
- Dimensions (estimated if not exact)
- Defects or Damage (be honest and specific)

Provide your best estimation even if you're uncertain. Format your response as JSON with this exact structure:

{
  "title": "string",
  "price": number,
  "category": "string",
  "condition": "New" | "Like New" | "Good" | "Fair",
  "tags": ["string"],
  "description": "string",
  "confidence": number (0-1),
  "details": {
    "brand": "string or 'Unknown'",
    "model": "string or 'N/A'",
    "materials": ["string"],
    "dimensions": "string",
    "defects": ["string"]
  }
}`;
}
