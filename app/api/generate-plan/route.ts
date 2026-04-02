import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    const body = await req.json();

    const prompt = `
You are a senior developer.

Given this user flow JSON:

${JSON.stringify(body, null, 2)}

Generate:

1. Step-by-step implementation plan
2. Required backend APIs
3. Key edge cases

Keep it concise.
`;

    const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" +
        process.env.GEMINI_API_KEY,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                contents: [
                    {
                        parts: [{ text: prompt }],
                    },
                ],
            }),
        }
    );

    const data = await response.json();
    console.log("FULL GEMINI RESPONSE:", JSON.stringify(data, null, 2));
    console.log("API KEY RAW:", process.env.GEMINI_API_KEY);

    const result =
        data.candidates?.[0]?.content?.parts?.[0]?.text || "No response";

    return NextResponse.json({ result });
}