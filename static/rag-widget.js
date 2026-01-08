(function () {
  // Depois você troca para a URL real da sua API (Vercel/Cloudflare)
  const API_URL = window.__RAG_API_URL__ || "http://localhost:8787/ask";

  // Botão flutuante
  const btn = document.createElement("button");
  btn.setAttribute("aria-label", "Abrir ajuda com IA");
  btn.textContent = "Ajuda com IA";
  btn.style.cssText = [
    "position:fixed",
    "right:16px",
    "bottom:16px",
    "z-index:9999",
    "padding:10px 14px",
    "border-radius:999px",
    "border:0",
    "cursor:pointer",
    "font-weight:600",
    "background:#F58220",
    "color:#111",
    "box-shadow:0 8px 24px rgba(0,0,0,.25)",
  ].join(";");

  // Caixa
  const box = document.createElement("div");
  box.style.cssText = [
    "position:fixed",
    "right:16px",
    "bottom:64px",
    "z-index:9999",
    "width:360px",
    "max-width:calc(100vw - 32px)",
    "background:#111827",
    "color:#F9FAFB",
    "border-radius:16px",
    "border:1px solid rgba(255,255,255,.08)",
    "box-shadow:0 16px 40px rgba(0,0,0,.35)",
    "display:none",
    "overflow:hidden",
    "font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,Arial",
  ].join(";");

  box.innerHTML = `
    <div style="padding:10px 12px; display:flex; align-items:center; justify-content:space-between; background:#0B1220;">
      <div style="font-weight:700;">Assistente QuarkRH</div>
      <button id="rag-close" style="background:transparent;border:0;color:#9CA3AF;cursor:pointer;font-size:16px;">✕</button>
    </div>
    <div id="rag-messages" style="padding:12px; height:260px; overflow:auto; background:#111827;">
      <div style="padding:10px 12px; border-radius:12px; background:#0B1220; border:1px solid rgba(255,255,255,.06);">
        Oi! 👋 Pergunte algo sobre o QuarkRH. Eu respondo com base na base de conhecimento e sempre mostro as fontes.
      </div>
    </div>
    <div style="padding:10px 12px; display:flex; gap:8px; background:#0B1220; border-top:1px solid rgba(255,255,255,.06);">
      <input id="rag-q" placeholder="Ex: Como tirar a foto para o reconhecimento facial?"
        style="flex:1; padding:10px 10px; border-radius:12px; border:1px solid rgba(255,255,255,.12); background:#111827; color:#F9FAFB; outline:none;" />
      <button id="rag-send"
        style="padding:10px 12px; border-radius:12px; border:0; cursor:pointer; font-weight:700; background:#F58220; color:#111;">
        Enviar
      </button>
    </div>
  `;

  function toggle(open) {
    box.style.display = open ? "block" : "none";
  }

  btn.onclick = () => toggle(box.style.display === "none");
  box.querySelector("#rag-close").onclick = () => toggle(false);

  function addMsg(text, who) {
    const wrap = document.createElement("div");
    wrap.style.cssText = "margin-top:10px; display:flex; " + (who === "me" ? "justify-content:flex-end;" : "justify-content:flex-start;");
    const bubble = document.createElement("div");
    bubble.style.cssText = [
      "max-width:88%",
      "padding:10px 12px",
      "border-radius:12px",
      "white-space:pre-wrap",
      "line-height:1.35",
      who === "me"
        ? "background:#F58220; color:#111;"
        : "background:#0B1220; border:1px solid rgba(255,255,255,.06); color:#F9FAFB;",
    ].join(";");
    bubble.textContent = text;
    wrap.appendChild(bubble);
    const msgs = box.querySelector("#rag-messages");
    msgs.appendChild(wrap);
    msgs.scrollTop = msgs.scrollHeight;
  }

  function addSources(sources) {
    if (!sources?.length) return;
    const msgs = box.querySelector("#rag-messages");
    const wrap = document.createElement("div");
    wrap.style.cssText = "margin-top:8px;";
    const label = document.createElement("div");
    label.style.cssText = "font-size:12px; color:#9CA3AF; margin-bottom:6px;";
    label.textContent = "Fontes:";
    wrap.appendChild(label);

    sources.forEach((s) => {
      const a = document.createElement("a");
      a.href = s.url;
      a.target = "_blank";
      a.rel = "noreferrer";
      a.textContent = s.title;
      a.style.cssText = "display:block; font-size:13px; color:#7DD3FC; text-decoration:none; margin:4px 0;";
      wrap.appendChild(a);
    });

    msgs.appendChild(wrap);
    msgs.scrollTop = msgs.scrollHeight;
  }

  async function ask() {
    const input = box.querySelector("#rag-q");
    const q = (input.value || "").trim();
    if (!q) return;

    addMsg(q, "me");
    input.value = "";

    // Mostra “pensando…”
    addMsg("Buscando…", "bot");
    const msgs = box.querySelector("#rag-messages");
    const lastBubble = msgs.lastElementChild?.firstElementChild;

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });

      // Se a API não existir ainda, cai no mock
      if (!res.ok) throw new Error("API not ready");
      const data = await res.json();

      if (lastBubble) lastBubble.textContent = data.answer || "Não encontrei uma resposta agora.";
      addSources(data.sources);
    } catch (e) {
      if (lastBubble) {
        lastBubble.textContent =
          "Ainda não estou conectado à IA. (Isso é um mock do widget.)\n\nQuando a API do RAG estiver pronta, eu vou responder aqui com fontes da base de conhecimento.";
      }
    }
  }

  box.querySelector("#rag-send").onclick = ask;
  box.querySelector("#rag-q").addEventListener("keydown", (e) => {
    if (e.key === "Enter") ask();
  });

  document.body.appendChild(btn);
  document.body.appendChild(box);
})();
