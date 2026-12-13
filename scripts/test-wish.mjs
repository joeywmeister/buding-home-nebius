// Smoke test for the Nebius Token Factory integration.
// Usage: NEBIUS_API_KEY=... node scripts/test-wish.mjs "your wish"
const wish = process.argv[2] || "希望布丁圣诞快乐！";
const key = process.env.NEBIUS_API_KEY;
if (!key) {
  console.error("Set NEBIUS_API_KEY first (from tokenfactory.nebius.com).");
  process.exit(1);
}
const resp = await fetch("https://api.tokenfactory.nebius.com/v1/chat/completions", {
  method: "POST",
  headers: {
    "content-type": "application/json",
    authorization: `Bearer ${key}`,
  },
  body: JSON.stringify({
    model: process.env.NEBIUS_MODEL || "meta-llama/Meta-Llama-3.1-8B-Instruct-fast",
    messages: [
      { role: "system", content: "You are Buding, a cheerful lutino cockatiel. Reply in the user's language, at most two sentences." },
      { role: "user", content: wish },
    ],
    max_tokens: 120,
  }),
});
console.log(resp.status);
const data = await resp.json();
console.log(data?.choices?.[0]?.message?.content ?? JSON.stringify(data).slice(0, 500));
