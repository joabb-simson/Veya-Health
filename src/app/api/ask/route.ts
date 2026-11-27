import { NextResponse } from "next/server";

/**
 * Optional Groq Q&A grounded ONLY on the approved care plan JSON.
 */
export async function POST(request: Request) {
  const apiKey = process.env.GROQ_API_KEY;
  const body = (await request.json()) as {
    question?: string;
    carePlan?: unknown;
    language?: string;
    fallback?: string;
  };

  const fallback =
    body.fallback ||
    "I can’t confirm that from your doctor’s instructions. Please check with your doctor.";

  if (!apiKey) {
    return NextResponse.json({ ok: false, answer: fallback, reason: "no_key" });
  }

  if (!body.question || !body.carePlan) {
    return NextResponse.json({ ok: false, answer: fallback }, { status: 400 });
  }

  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        temperature: 0,
        messages: [
          {
            role: "system",
            content: `Answer ONLY using the approved care plan. If the answer is not present, reply exactly: ${fallback}
Do not diagnose, prescribe, or invent details. Reply in language code: ${body.language || "en"}.`,
          },
          {
            role: "user",
            content: `Care plan JSON:\n${JSON.stringify(body.carePlan)}\n\nQuestion: ${body.question}`,
          },
        ],
      }),
    });

    if (!res.ok) {
      return NextResponse.json({ ok: false, answer: fallback }, { status: 502 });
    }

    const data = await res.json();
    const answer = data.choices?.[0]?.message?.content?.trim() || fallback;
    return NextResponse.json({ ok: true, answer });
  } catch {
    return NextResponse.json({ ok: false, answer: fallback }, { status: 500 });
  }
}
