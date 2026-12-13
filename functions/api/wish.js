// Buding Home — Christmas wish reply, powered by Nebius Token Factory.
// Cloudflare Pages Function: POST /api/wish  { "wish": "..." }
// The API key lives only in the Pages environment variable NEBIUS_API_KEY
// (set it in the Cloudflare dashboard; never commit it).
// Without a key — or if the API is unreachable — visitors still get a
// friendly canned reply from Buding, so the page never breaks.

const NEBIUS_BASE_URL = "https://api.tokenfactory.nebius.com/v1";
const DEFAULT_MODEL = "meta-llama/Meta-Llama-3.1-8B-Instruct-fast";

const FALLBACKS = [
  "布丁听见啦！这个愿望已经挂到圣诞树最高的那根枝上，圣诞老人一眼就能看见。🎄",
  "啾！布丁把你的愿望叼进小屋啦，今晚就写进给圣诞老人的信里。",
  "愿望收到！布丁歪头想了想：这么好的愿望，值得一颗金色圣诞球。",
];

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}

export async function onRequestPost({ request, env }) {
  let wish = "";
  try {
    const data = await request.json();
    wish = String(data.wish || "").trim().slice(0, 200);
  } catch {
    return json({ error: "invalid json" }, 400);
  }
  if (!wish) return json({ error: "wish is empty" }, 400);

  const fallback = FALLBACKS[Math.floor(Math.random() * FALLBACKS.length)];
  if (!env.NEBIUS_API_KEY) {
    return json({ reply: fallback, source: "fallback-no-key" });
  }

  try {
    const resp = await fetch(`${NEBIUS_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${env.NEBIUS_API_KEY}`,
      },
      body: JSON.stringify({
        model: env.NEBIUS_MODEL || DEFAULT_MODEL,
        messages: [
          {
            role: "system",
            content:
              "You are Buding, a cheerful lutino cockatiel (pure yellow wings, " +
              "orange cheeks) hosting a colorful Christmas home page for Merry " +
              "Shipmas. Reply to the visitor's Christmas wish in the same " +
              "language they used, in at most two warm, playful sentences. " +
              "Mention hanging the wish on the Christmas tree. No hashtags.",
          },
          { role: "user", content: wish },
        ],
        max_tokens: 120,
        temperature: 0.8,
      }),
    });
    if (!resp.ok) throw new Error(`nebius ${resp.status}`);
    const data = await resp.json();
    const reply = data?.choices?.[0]?.message?.content?.trim();
    if (!reply) throw new Error("empty completion");
    return json({ reply, source: "nebius-token-factory" });
  } catch {
    return json({ reply: fallback, source: "fallback-api-error" });
  }
}
