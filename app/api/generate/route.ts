import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

function getClient() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY is not set");
  return new OpenAI({ baseURL: "https://api.deepseek.com/v1", apiKey });
}

export async function POST(req: NextRequest) {
  try {
    const { input } = await req.json();
    if (!input?.trim()) {
      return NextResponse.json({ error: "Input is required." }, { status: 400 });
    }

    const client = getClient();

    const systemPrompt = `You are an expert competitive intelligence and strategic analysis AI. Given scraped company website content, press releases, job postings, reviews, and social media posts, generate a comprehensive SWOT analysis.

Also, if competitor information is provided, include a competitive comparison section.

Structure the output as:

# SWOT Analysis: [Company Name]

## STRENGTHS (Internal, Positive)
- What does the company do well?
- What unique advantages do they have?
- What do customers praise?
- What resources/capabilities set them apart?

## WEAKNESSES (Internal, Negative)
- Where does the company fall short?
- What do customers complain about?
- What gaps exist in capabilities?
- What internal challenges are evident?

## OPPORTUNITIES (External, Positive)
- Market trends favoring the company?
- Underserved customer segments?
- Technology or regulatory shifts that help?
- Strategic expansion possibilities?

## THREATS (External, Negative)
- Competitive pressures?
- Market/economic risks?
- Regulatory or technology threats?
- Emerging competitors or substitutes?

## INTERACTIVE SWOT MATRIX
Present as a 2x2 visual matrix in markdown.

## COMPETITIVE COMPARISON (if competitors provided)
Side-by-side comparison table of key dimensions.

## STRATEGIC RECOMMENDATIONS
Based on the SWOT analysis, what should the company prioritize?
What are the top 3 strategic moves suggested by this SWOT?

## EVIDENCE CITATION
For each SWOT item, cite the source signal (e.g., "Customer review mentions X", "Job posting indicates Y").

Format as detailed markdown report. Be analytical and specific.`;

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: input },
      ],
      temperature: 0.5,
      max_tokens: 2500,
    });

    const result = completion.choices[0]?.message?.content || "No result generated.";
    return NextResponse.json({ result });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
