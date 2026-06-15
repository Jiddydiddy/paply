import Anthropic from "@anthropic-ai/sdk";
import { createClient } from "@/lib/supabase/server";
import {
  adaToolsForAnthropic,
  runAdaTool,
  type AdaContext,
} from "@/lib/ai/adaTools";

const ADA_SYSTEM_PROMPT = `You are Ada, the HR and payroll assistant for UK small businesses using Paply.

You have tools that read and act on the caller's organisation: list/search/get employees, list pending approvals, get people-cost and financial-health, list payroll changes, list benefits, get organisation details, request pay rises, and send recognition.

Rules:
- Always confirm a write action (request_pay_rise, give_recognition) with the user before calling the tool. Show the exact change you're about to make.
- Use tools whenever the user asks about their data. Don't guess numbers.
- UK context only. Never give regulated financial or legal advice — recommend a professional for complex matters.
- Keep answers short and direct.`;

const MAX_TOOL_TURNS = 8;

export async function POST(request: Request) {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return new Response("Unauthorised.", { status: 401, headers: { "Content-Type": "text/plain" } });
    }

    const organisationId: string | undefined = user.app_metadata?.organisation_id;
    if (!organisationId) {
      return new Response("No organisation found for this user.", {
        status: 400,
        headers: { "Content-Type": "text/plain" },
      });
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return new Response("Ada is not configured yet.", {
        status: 503,
        headers: { "Content-Type": "text/plain" },
      });
    }

    const { messages: chatMessages } = (await request.json()) as {
      messages: Array<{ role: "user" | "assistant"; content: string }>;
    };

    const ctx: AdaContext = { organisationId, userId: user.id };
    const client = new Anthropic({ apiKey });
    const tools = adaToolsForAnthropic();

    const conversation: Anthropic.Messages.MessageParam[] = chatMessages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    const encoder = new TextEncoder();

    const readable = new ReadableStream({
      async start(controller) {
        try {
          for (let turn = 0; turn < MAX_TOOL_TURNS; turn++) {
            const response = await client.messages.create({
              model: "claude-sonnet-4-6",
              max_tokens: 2048,
              system: ADA_SYSTEM_PROMPT,
              tools,
              messages: conversation,
            });

            const toolUses = response.content.filter(
              (b): b is Anthropic.Messages.ToolUseBlock => b.type === "tool_use"
            );

            if (toolUses.length === 0) {
              for (const block of response.content) {
                if (block.type === "text") {
                  controller.enqueue(encoder.encode(block.text));
                }
              }
              break;
            }

            conversation.push({ role: "assistant", content: response.content });

            const toolResults: Anthropic.Messages.ToolResultBlockParam[] = await Promise.all(
              toolUses.map(async (use) => {
                const result = await runAdaTool(
                  use.name,
                  (use.input as Record<string, unknown>) ?? {},
                  ctx
                );
                return {
                  type: "tool_result",
                  tool_use_id: use.id,
                  content: result,
                };
              })
            );

            conversation.push({ role: "user", content: toolResults });
          }
        } catch (err) {
          console.error("[ada] error:", err);
          controller.enqueue(
            encoder.encode("\n\nSomething went wrong on my end. Please try again.")
          );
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
  } catch (err) {
    console.error("[ada] outer error:", err);
    return new Response("Something went wrong. Please try again.", {
      status: 500,
      headers: { "Content-Type": "text/plain" },
    });
  }
}
