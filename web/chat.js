/* Khung chat trợ lý Unison – gọi chat.php (Qwen). Dùng chung nút tròn #fab của trang. */
(function () {
  const TX = {
    vi: { title: "Trợ lý Unison", sub: "Thường trả lời ngay · nhân viên hỗ trợ 8:00–22:00", ph: "Nhập câu hỏi…", send: "Gửi",
      hi: "Xin chào! Tôi là trợ lý của Unison Residences. Tôi có thể báo giá, kiểm tra phòng trống và tư vấn chọn nơi ở. Anh/chị đi mấy người và định ở ngày nào ạ?",
      q: ["Giá phòng cuối tuần này?", "Đi 8 người nên ở đâu?", "Từ sân bay đến thế nào?", "Gặp nhân viên"],
      direct: "Nhắn trực tiếp", typing: "Đang trả lời…", note: "Trợ lý AI có thể nhầm; giá và đặt phòng do nhân viên xác nhận. Tin nhắn được lưu để hỗ trợ đặt phòng, xin đừng gửi số thẻ hay giấy tờ tùy thân.", reset: "Cuộc trò chuyện mới" },
    en: { title: "Unison Assistant", sub: "Instant replies · staff available 8am–10pm", ph: "Type your question…", send: "Send",
      hi: "Hi! I'm the Unison Residences assistant. I can check prices and availability and help you choose a place. How many guests, and which dates?",
      q: ["Price for this weekend?", "Best place for 8 people?", "How to get from the airport?", "Talk to a person"],
      direct: "Message us directly", typing: "Typing…", note: "AI assistant – may make mistakes; staff confirm prices and bookings. Chats are saved to help with your booking; please don't share card or ID numbers.", reset: "New chat" },
    zh: { title: "Unison 智能助手", sub: "即时回复 · 人工客服 8:00–22:00", ph: "请输入您的问题…", send: "发送",
      hi: "您好！我是 Unison Residences 的助手，可以为您查询价格和空房，并推荐合适的住处。请问几位入住？哪几天？",
      q: ["这个周末多少钱？", "8 个人住哪里好？", "从机场怎么过去？", "联系人工客服"],
      direct: "直接联系我们", typing: "正在回复…", note: "AI 助手可能出错，价格与预订以工作人员确认为准。聊天记录会保存以便处理预订，请勿发送银行卡或证件号码。", reset: "新对话" },
  };
  const L = () => { const x = (document.documentElement.lang || "en").slice(0, 2); return TX[x] ? x : "en"; };
  const T = () => TX[L()] || TX.en;
  const ev = (a, n) => { try { (window._paq = window._paq || []).push(["trackEvent", "Chatbot", a, n || L()]); } catch (e) {} };
  let st = { sid: "", m: [], open: false };
  try { st = Object.assign(st, JSON.parse(sessionStorage.getItem("uchat") || "{}")); } catch (e) {}
  if (!st.sid) st.sid = Math.random().toString(36).slice(2, 12);
  const save = () => { try { sessionStorage.setItem("uchat", JSON.stringify({ sid: st.sid, m: st.m.slice(-30) })); } catch (e) {} };

  const css = `
#uchat{position:fixed;right:18px;bottom:88px;z-index:70;width:min(380px,calc(100vw - 24px));height:min(600px,calc(100vh - 120px));background:var(--card,#fff);color:var(--ink,#2a2119);border:1px solid var(--line,#eadfd3);border-radius:18px;box-shadow:0 18px 50px rgba(60,30,10,.28);display:none;flex-direction:column;overflow:hidden;font-family:'Be Vietnam Pro',system-ui,sans-serif}
#uchat.on{display:flex}
#uchat .uh{background:var(--grad,#8a5a33);color:#fff;padding:12px 14px;display:flex;align-items:center;gap:10px}
#uchat .uh b{display:block;font-size:15px}#uchat .uh small{opacity:.9;font-size:12px}
#uchat .uh button{margin-left:auto;background:rgba(255,255,255,.18);border:0;color:#fff;border-radius:50%;width:32px;height:32px;font-size:16px;cursor:pointer}
#uchat .ub{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:8px;background:var(--bg,#fbf8f4)}
#uchat .um{max-width:85%;padding:9px 12px;border-radius:14px;font-size:14.5px;line-height:1.45;white-space:pre-wrap;word-wrap:break-word}
#uchat .um.a{background:var(--card,#fff);border:1px solid var(--line,#eadfd3);align-self:flex-start;border-bottom-left-radius:4px}
#uchat .um.u{background:var(--br,#a8774b);color:#fff;align-self:flex-end;border-bottom-right-radius:4px}
#uchat .um.t{opacity:.7;font-style:italic}
#uchat .uq{display:flex;flex-wrap:wrap;gap:6px;padding:0 14px 8px;background:var(--bg,#fbf8f4)}
#uchat .uq button{border:1px solid var(--br2,#c79a6b);background:transparent;color:var(--br3,#6b4423);border-radius:16px;padding:6px 10px;font-size:13px;cursor:pointer}
#uchat form{display:flex;gap:8px;padding:10px;border-top:1px solid var(--line,#eadfd3)}
#uchat textarea{flex:1;resize:none;border:1px solid var(--line,#eadfd3);border-radius:12px;padding:9px 10px;font:inherit;font-size:15px;background:var(--card,#fff);color:inherit;height:42px;max-height:110px}
#uchat form button{border:0;background:var(--br,#a8774b);color:#fff;border-radius:12px;padding:0 14px;font-size:14px;cursor:pointer}
#uchat .uf{font-size:11px;color:var(--mute,#7a6a5b);padding:0 12px 8px;display:flex;justify-content:space-between;gap:8px}
#uchat .uf a{color:var(--br3,#6b4423);cursor:pointer;text-decoration:underline;white-space:nowrap}
@media (max-width:520px){#uchat{right:12px;bottom:84px;height:calc(100vh - 110px)}}`;
  const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
  const box = document.createElement("div"); box.id = "uchat"; box.setAttribute("role", "dialog"); document.body.appendChild(box);

  const esc = x => String(x).replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  function draw() {
    const t = T();
    const msgs = (st.m.length ? st.m : [{ r: "a", t: t.hi }]).map(m => `<div class="um ${m.r}">${esc(m.t)}</div>`).join("");
    box.innerHTML = `<div class="uh"><div><b>${t.title}</b><small>${t.sub}</small></div><button data-x aria-label="Close">✕</button></div>
<div class="ub" id="ucb">${msgs}${busy ? `<div class="um a t">${t.typing}</div>` : ""}</div>
${st.m.length < 2 ? `<div class="uq">${t.q.map(x => `<button type="button" data-q="${esc(x)}">${esc(x)}</button>`).join("")}</div>` : ""}
<form id="ucf"><textarea id="uci" placeholder="${t.ph}" maxlength="600" rows="1"></textarea><button>${t.send}</button></form>
<div class="uf"><span>${t.note}</span><span><a data-d>${t.direct}</a> · <a data-r>${t.reset}</a></span></div>`;
    const b = box.querySelector("#ucb"); b.scrollTop = b.scrollHeight;
  }
  let busy = false;
  async function send(text) {
    text = String(text || "").trim(); if (!text || busy) return;
    if (!st.m.length) st.m.push({ r: "a", t: T().hi });
    st.m.push({ r: "u", t: text }); busy = true; draw(); save();
    ev(st.m.filter(m => m.r === "u").length === 1 ? "Gửi câu đầu" : "Gửi tin");
    let a = null, h = 0;
    try {
      const r = await fetch("chat.php", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sid: st.sid, lang: L(), m: st.m.slice(-12) }) });
      const j = await r.json(); a = j.a; h = j.h;
    } catch (e) {}
    busy = false;
    st.m.push({ r: "a", t: a || ({ vi: "Mất kết nối, anh/chị thử lại hoặc nhắn WhatsApp +84 938 936 253 nhé.", zh: "网络中断，请重试或通过 WhatsApp +84 938 936 253 联系我们。" }[L()] || "Connection lost – please try again or WhatsApp +84 938 936 253.") });
    if (h) ev("Chuyển nhân viên");
    save(); draw(); const i = box.querySelector("#uci"); if (i) i.focus();
  }
  box.addEventListener("click", e => {
    const q = e.target.closest("[data-q]"); if (q) { send(q.dataset.q); return; }
    if (e.target.closest("[data-x]")) { box.classList.remove("on"); return; }
    if (e.target.closest("[data-r]")) { st.m = []; st.sid = Math.random().toString(36).slice(2, 12); save(); draw(); return; }
    if (e.target.closest("[data-d]")) { const p = document.getElementById("pop"); if (p) p.classList.add("on"); box.classList.remove("on"); ev("Bấm nhắn trực tiếp"); }
  });
  box.addEventListener("submit", e => { e.preventDefault(); const i = box.querySelector("#uci"); const v = i.value; i.value = ""; send(v); });
  box.addEventListener("keydown", e => { if (e.target.id === "uci" && e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); box.querySelector("#ucf").requestSubmit(); } });
  function toggle() { const on = !box.classList.contains("on"); box.classList.toggle("on", on); if (on) { draw(); ev("Mở khung chat"); setTimeout(() => { const i = box.querySelector("#uci"); if (i && matchMedia("(min-width:700px)").matches) i.focus(); }, 50); const p = document.getElementById("pop"); if (p) p.classList.remove("on"); } }
  document.addEventListener("click", e => { if (e.target.closest("#fab")) { e.preventDefault(); e.stopImmediatePropagation(); toggle(); } }, true);
  document.addEventListener("keydown", e => { if (e.key === "Escape" && box.classList.contains("on")) box.classList.remove("on"); });
})();
