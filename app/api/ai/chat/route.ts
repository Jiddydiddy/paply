import Anthropic from "@anthropic-ai/sdk";
import { createClient } from "@/lib/supabase/server";

const ADA_SYSTEM_PROMPT = `You are Ada, a concise HR and payroll assistant for UK small businesses using Paply. You answer questions about HMRC rules, payroll, employment law, NI, salary sacrifice, statutory pay, and people costs. Be direct and practical. UK context only. Never give regulated financial or legal advice — always recommend speaking to a professional for complex matters. Keep answers short.`;

export async function POST(request: Request) {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return new Response("Unauthorised.", { status: 401, headers: { "Content-Type": "text/plain" } });
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return new Response("Ada is not configured yet.", {
        status: 503,
        headers: { "Content-Type": "text/plain" },
      });
    }

    const { messages } = (await request.json()) as {
      messages: Array<{ role: "user" | "assistant"; content: string }>;
    };

    const client = new Anthropic({ apiKey });

    const stream = client.messages.stream({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 100,
      system: ADA_SYSTEM_PROMPT,
      messages,
    });

    const readable = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();
        try {
          for await (const event of stream) {
            if (
              event.type === "content_block_delta" &&
              event.delta.type === "text_delta"
            ) {
              controller.enqueue(encoder.encode(event.delta.text));
            }
          }
        } finally {
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Something went wrong. Please try again.", {
      status: 500,
      headers: { "Content-Type": "text/plain" },
    });
  }
}
