import { NextResponse } from "next/server";

/**
 * Optional Groq-powered care-plan extraction.
 * Works without a key by returning null so the client uses local extraction.
 */
export async function POST(request: Request) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return NextResponse.json({
      ok: false,
      reason: "GROQ_API_KEY not configured — using on-device extraction.",
    });
  }

  const body = (await request.json()) as { transcript?: string };
  const transcript = body.transcript?.trim();
  if (!transcript) {
    return NextResponse.json({ ok: false, reason: "Missing transcript" }, { status: 400 });
  }

  const prompt = `Extract a healthcare care plan from this consultation transcript.
Return ONLY valid JSON with keys:
doctorNotes (string), medicines (array of {name, strength, dosage, timing, duration, uncertain:boolean}),
tests (string[]), lifestyle (string[]), followUp (string|null).
Never invent medicines or dosages that were not clearly said. Mark unclear items uncertain:true.
Transcript:
${transcript}`;

  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        temperature: 0.1,
        messages: [
          {
            role: "system",
            content:
              "You are a careful medical documentation assistant. Never invent clinical details.",
          },
          { role: "user", content: prompt },
        ],
        response_format: { type: "json_object" },
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      return NextResponse.json({ ok: false, reason: err }, { status: 502 });
    }

    const data = await res.json();
    const content = data.choices?.[0]?.message?.content;
    const parsed = JSON.parse(content);
    return NextResponse.json({ ok: true, carePlan: parsed });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        reason: error instanceof Error ? error.message : "Extraction failed",
      },
      { status: 500 },
    );
  }
}
