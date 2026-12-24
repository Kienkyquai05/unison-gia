/* Khung chat Uni – trợ lý AI Unison, gọi chat.php. Biến nút #fab của trang thành nút "Hỏi Uni". */
(function () {
  const TX = {
    vi: { title: "Uni · Trợ lý Unison", sub: "Trợ lý AI · trả lời ngay · nhân viên 8:00–22:00", ask: "Hỏi Uni", askS: "Trả lời ngay · VI · EN · 中文", greet: "Dạ em chào anh/chị! Em là Uni. Cần em báo giá hay tìm nhà giúp không ạ?", ph: "Nhập câu hỏi…", send: "Gửi",
      hi: "Dạ em chào anh/chị! Em là Uni, trợ lý AI của Unison. Em báo giá, kiểm tra phòng trống và gợi ý nhà hợp với đoàn mình. Anh/chị đi mấy người và định ở ngày nào ạ?",
      q: ["Giá phòng cuối tuần này?", "Đi 8 người nên ở đâu?", "Từ sân bay đến thế nào?", "Gặp nhân viên"],
      direct: "Nhắn trực tiếp", typing: "Đang trả lời…", note: "Trợ lý AI có thể nhầm; giá và đặt phòng do nhân viên xác nhận. Tin nhắn được lưu để hỗ trợ đặt phòng, xin đừng gửi số thẻ hay giấy tờ tùy thân.", reset: "Cuộc trò chuyện mới" },
    en: { title: "Uni · Unison assistant", sub: "AI assistant · instant replies · staff 8am–10pm", ask: "Ask Uni", askS: "Instant replies · EN · 中文 · VI", greet: "Hi! I'm Uni, the Unison assistant. Need prices or help choosing a place?", ph: "Type your question…", send: "Send",
      hi: "Hi! I'm Uni, Unison's AI assistant. I can check prices and availability and help you choose a place. How many guests, and which dates?",
      q: ["Price for this weekend?", "Best place for 8 people?", "How to get from the airport?", "Talk to a person"],
      direct: "Message us directly", typing: "Typing…", note: "AI assistant – may make mistakes; staff confirm prices and bookings. Chats are saved to help with your booking; please don't share card or ID numbers.", reset: "New chat" },
    zh: { title: "优尼 Uni · Unison 助手", sub: "AI 助手 · 即时回复 · 人工 8:00–22:00", ask: "问优尼", askS: "即时回复 · 中文 · EN · VI", greet: "您好！我是 Unison 的助手优尼，需要帮您查价格或推荐住处吗？", ph: "请输入您的问题…", send: "发送",
      hi: "您好！我是优尼（Uni），Unison 的 AI 助手，可以为您查询价格和空房，并推荐合适的住处。请问几位入住？哪几天？",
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

  const FACE = c => `<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M34 52 Q43 38 52 52" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round"/><path d="M68 52 Q77 38 86 52" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round"/><path d="M36 66 Q36 90 60 90 Q84 90 84 66" fill="none" stroke="${c}" stroke-width="10" stroke-linecap="round"/></svg>`;
  const IMG = "img/uni/";
  const OWL = (anim) => anim ? `<span class="uowl" aria-hidden="true"><img src="${IMG}uni-body.png" alt=""><img class="uwh" src="${IMG}uni-hand.png" alt=""><img class="ulid" src="${IMG}uni-lids.png" alt=""></span>` : `<img class="uowl1" src="${IMG}uni.png" alt="" aria-hidden="true">`;
  const css = `
.uowl{position:relative;display:block;width:100%;height:100%}
.uowl img{position:absolute;inset:0;width:100%;height:100%;display:block}
.uowl .uwh{transform-origin:81.7% 80%;animation:uwave 6s ease-in-out 1s infinite}
.uowl .ulid{transform-origin:50% 31.7%;transform:scaleY(0);animation:ublink 4.6s linear infinite}
@keyframes uwave{0%,22%,100%{transform:rotate(0)}4%{transform:rotate(-22deg)}8%{transform:rotate(12deg)}12%{transform:rotate(-18deg)}16%{transform:rotate(8deg)}}
@keyframes ublink{0%,90%,100%{transform:scaleY(0)}92.5%{transform:scaleY(1)}95%{transform:scaleY(0)}}
#fab.uni:hover .uwh{animation-duration:1.6s}
.uowl1{width:100%;height:100%;display:block}
#fab.uni{width:auto;height:64px;border-radius:32px;padding:0 22px 0 8px;gap:12px;display:flex;align-items:center;background:#A8774B;color:#fff;font-family:'Be Vietnam Pro',system-ui,sans-serif;cursor:pointer;box-shadow:0 12px 30px rgba(122,82,48,.35);bottom:20px;right:20px}
#fab.uni .uface{position:relative;width:54px;height:54px;margin-top:-6px;border-radius:18px;background:#FBF1E4;display:block;flex:none;padding:2px;box-sizing:border-box}

#fab.uni .uon{position:absolute;right:-3px;bottom:-3px;width:13px;height:13px;border-radius:50%;background:#34C38F;border:3px solid #A8774B}
#fab.uni .utx{display:flex;flex-direction:column;align-items:flex-start;line-height:1.25;text-align:left}
#fab.uni .utx b{font-size:16px}#fab.uni .utx small{font-size:12px;color:#FFF4E8}
#fab.uni .ubd{position:absolute;top:-5px;right:-5px;min-width:22px;height:22px;border-radius:11px;background:#D93B3B;color:#fff;font-size:12px;font-weight:700;display:grid;place-items:center;border:2px solid #fff;box-sizing:border-box}
@keyframes uhop{0%,100%{transform:translateY(0)}40%{transform:translateY(-8px)}60%{transform:translateY(0)}75%{transform:translateY(-3px)}}
#fab.uni.hop{animation:uhop 1.4s ease 3}
#unig{position:fixed;right:20px;bottom:98px;z-index:61;width:300px;box-sizing:border-box;background:#fff;color:#2A2119;border:1px solid #EADFD3;border-radius:20px 20px 6px 20px;padding:13px 40px 13px 78px;font:14.5px/1.5 'Be Vietnam Pro',system-ui,sans-serif;box-shadow:0 14px 36px rgba(60,30,10,.18);cursor:pointer;display:none}
#unig.on{display:block}#unig .ugo{position:absolute;left:10px;top:50%;width:60px;height:60px;margin-top:-30px}#unig b{display:block;font-size:14px}
#unig button{position:absolute;top:9px;right:9px;width:26px;height:26px;border:0;border-radius:50%;background:#F3E6D6;color:#6B4423;font-size:12px;cursor:pointer}
@media (max-width:700px){#fab.uni{width:64px;height:64px;padding:0;border-radius:22px;justify-content:center;background:#FBF1E4;border:2px solid #A8774B;right:14px;bottom:16px}#fab.uni .utx{display:none}#fab.uni .uface{width:60px;height:60px;margin:0;background:transparent;padding:0}#fab.uni .uon{border-color:#FBF1E4;right:2px;bottom:2px}#unig{right:14px;bottom:90px;width:270px}}
@media (prefers-reduced-motion:reduce){.uowl .uwh,.uowl .ulid{animation:none}#fab.uni.hop{animation:none}#uchat .td span{animation:none}}
#uchat{position:fixed;right:20px;bottom:96px;z-index:70;width:min(400px,calc(100vw - 24px));height:min(640px,calc(100vh - 120px));background:#fff;color:#2A2119;border:1px solid #EADFD3;border-radius:22px;box-shadow:0 18px 50px rgba(60,30,10,.28);display:none;flex-direction:column;overflow:hidden;font-family:'Be Vietnam Pro',system-ui,sans-serif}
#uchat.on{display:flex}
#uchat .uh{background:#A8774B;color:#fff;padding:14px 14px 14px 16px;display:flex;align-items:center;gap:12px}
#uchat .uh .uav{position:relative;width:48px;height:48px;border-radius:16px;background:#FBF1E4;display:block;flex:none;padding:2px;box-sizing:border-box}

#uchat .uh .uon{position:absolute;right:-3px;bottom:-3px;width:12px;height:12px;border-radius:50%;background:#34C38F;border:3px solid #A8774B}
#uchat .uh b{display:block;font-size:16px}#uchat .uh small{color:#FFF4E8;font-size:12px}
#uchat .uh button{margin-left:auto;background:rgba(255,255,255,.18);border:0;color:#fff;border-radius:50%;width:34px;height:34px;font-size:16px;cursor:pointer;flex:none}
#uchat .ub{flex:1;overflow-y:auto;padding:16px 14px;display:flex;flex-direction:column;gap:10px;background:#FBF6F0}
#uchat .ur{display:flex;gap:8px;align-items:flex-end;max-width:92%}
#uchat .ur .uav{width:30px;height:30px;border-radius:10px;background:#FBF1E4;border:1px solid #EADFD3;display:block;flex:none;overflow:hidden}

#uchat .um{max-width:85%;padding:10px 13px;border-radius:16px;font-size:14.5px;line-height:1.5;white-space:pre-wrap;word-wrap:break-word}
#uchat .ur .um{max-width:none}
#uchat .um.a{background:#fff;border:1px solid #EFE4D8;border-bottom-left-radius:4px}
#uchat .um.u{background:#A8774B;color:#fff;align-self:flex-end;border-bottom-right-radius:4px}
@keyframes udot{0%,60%,100%{transform:translateY(0);opacity:.5}30%{transform:translateY(-4px);opacity:1}}
#uchat .td{display:flex;gap:5px;align-items:center;padding:12px 14px}
#uchat .td span{width:7px;height:7px;border-radius:50%;background:#A8774B;animation:udot 1.2s infinite}
#uchat .td span:nth-child(2){animation-delay:.15s}#uchat .td span:nth-child(3){animation-delay:.3s}
#uchat .uq{display:flex;flex-wrap:wrap;gap:6px;padding:8px 14px 4px;background:#FBF6F0}
#uchat .uq button{border:1px solid #D9BFA2;background:#fff;color:#6B4423;border-radius:999px;padding:7px 12px;font-size:13px;cursor:pointer;font-family:inherit}
#uchat form{display:flex;gap:8px;padding:10px 14px;background:#FBF6F0;margin:0}
#uchat textarea{flex:1;resize:none;border:1px solid #E5D6C6;border-radius:23px;padding:11px 16px;font:inherit;font-size:15px;background:#fff;color:inherit;height:46px;max-height:110px;box-sizing:border-box}
#uchat form button{border:0;background:#A8774B;color:#fff;border-radius:50%;width:46px;height:46px;flex:none;display:grid;place-items:center;cursor:pointer}
#uchat .uf{font-size:11px;line-height:1.45;color:#6B5A49;padding:0 16px 12px;background:#FBF6F0;display:flex;flex-direction:column;gap:4px}
#uchat .uf a{color:#6B4423;cursor:pointer;text-decoration:underline;white-space:nowrap}
@media (max-width:520px),(max-height:560px){#uchat{right:10px;top:10px;bottom:92px;height:auto}#uchat textarea{font-size:16px}}
@media (max-height:560px){#uchat{bottom:10px}#uchat .uq{flex-wrap:nowrap;overflow-x:auto}#uchat .uq button{flex:none}#uchat .uh{padding-top:8px;padding-bottom:8px}}
@media (max-height:680px){#uchat .uq{flex-wrap:nowrap;overflow-x:auto}#uchat .uq button{flex:none}}
#uchat.kb{top:var(--kt);bottom:auto;height:var(--kh)}#uchat.kb .uq,#uchat.kb .uf{display:none}`;
  const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
  const box = document.createElement("div"); box.id = "uchat"; box.setAttribute("role", "dialog"); document.body.appendChild(box);

  const esc = x => String(x).replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  function draw() {
    const t = T(), fc = OWL(false), fa = OWL(true);
    const msgs = (st.m.length ? st.m : [{ r: "a", t: t.hi }]).map(m => m.r === "a" ? `<div class="ur"><span class="uav">${fc}</span><div class="um a">${esc(m.t)}</div></div>` : `<div class="um u">${esc(m.t)}</div>`).join("");
    box.innerHTML = `<div class="uh"><span class="uav">${fa}<span class="uon"></span></span><div><b>${t.title}</b><small>${t.sub}</small></div><button data-x aria-label="Close">✕</button></div>
<div class="ub" id="ucb">${msgs}${busy ? `<div class="ur"><span class="uav">${fc}</span><div class="um a td" aria-label="${t.typing}"><span></span><span></span><span></span></div></div>` : ""}</div>
${st.m.length < 2 ? `<div class="uq">${t.q.map(x => `<button type="button" data-q="${esc(x)}">${esc(x)}</button>`).join("")}</div>` : ""}
<form id="ucf"><textarea id="uci" placeholder="${t.ph}" maxlength="600" rows="1" aria-label="${t.ph}"></textarea><button aria-label="${t.send}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13"/><path d="M13 6l6 6-6 6"/></svg></button></form>
<div class="uf"><span>${t.note}</span><span><a data-d>${t.direct}</a> · <a data-r>${t.reset}</a></span></div>`;
    const b = box.querySelector("#ucb"); b.scrollTop = st.m.length ? b.scrollHeight : 0;
  }
  /* Điện thoại: khi bàn phím hiện lên thì co khung chat vào phần màn hình còn nhìn thấy */
  const vv = window.visualViewport;
  function fit() {
    const kb = !!vv && box.classList.contains("on") && document.activeElement && document.activeElement.id === "uci" && matchMedia("(pointer:coarse)").matches && vv.scale < 1.1 && document.documentElement.clientHeight - vv.height > 120;
    if (kb) { box.style.setProperty("--kt", vv.offsetTop + 6 + "px"); box.style.setProperty("--kh", vv.height - 12 + "px"); }
    if (kb !== box.classList.contains("kb")) { box.classList.toggle("kb", kb); const b = box.querySelector("#ucb"); if (b) b.scrollTop = b.scrollHeight; }
  }
  if (vv) { vv.addEventListener("resize", fit); vv.addEventListener("scroll", fit); }
  box.addEventListener("focusin", () => setTimeout(fit, 300)); box.addEventListener("focusout", () => setTimeout(fit, 100));
  let busy = false;
  async function send(text) {
    text = String(text || "").trim(); if (!text || busy) return;
    if (!st.m.length) st.m.push({ r: "a", t: T().hi });
    st.m.push({ r: "u", t: text }); busy = true; draw(); save();
    ev(st.m.filter(m => m.r === "u").length === 1 ? "Gửi câu đầu" : "Gửi tin");
    let a = null, h = 0;
    try {
      const r = await fetch("chat.php", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sid: st.sid, lang: document.documentElement.lang === "zh-TW" ? "zt" : L(), m: st.m.slice(-12) }) });
      const j = await r.json(); a = j.a; h = j.h;
    } catch (e) {}
    busy = false;
    st.m.push({ r: "a", t: a || ({ vi: "Mất kết nối, anh/chị thử lại hoặc nhắn WhatsApp +84 938 936 253 nhé.", zh: "网络中断，请重试或通过 WhatsApp +84 938 936 253 联系我们。" }[L()] || "Connection lost – please try again or WhatsApp +84 938 936 253.") });
    if (h) ev("Chuyển nhân viên");
    save(); draw(); const i = box.querySelector("#uci"); if (i && matchMedia("(min-width:700px)").matches) i.focus(); fit();
  }
  box.addEventListener("click", e => {
    const q = e.target.closest("[data-q]"); if (q) { send(q.dataset.q); return; }
    if (e.target.closest("[data-x]")) { box.classList.remove("on"); return; }
    if (e.target.closest("[data-r]")) { st.m = []; st.sid = Math.random().toString(36).slice(2, 12); save(); draw(); return; }
    if (e.target.closest("[data-d]")) { const p = document.getElementById("pop"); if (p) p.classList.add("on"); box.classList.remove("on"); ev("Bấm nhắn trực tiếp"); }
  });
  box.addEventListener("submit", e => { e.preventDefault(); const i = box.querySelector("#uci"); const v = i.value; i.value = ""; send(v); });
  box.addEventListener("keydown", e => { if (e.target.id === "uci" && e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); box.querySelector("#ucf").requestSubmit(); } });
  const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  const fab = document.getElementById("fab");
  const gr = document.createElement("div"); gr.id = "unig"; document.body.appendChild(gr);
  function launcher() {
    if (!fab) return; const t = T();
    fab.classList.add("uni"); fab.setAttribute("aria-label", t.ask);
    fab.innerHTML = `<span class="uface">${OWL(true)}<span class="uon"></span></span><span class="utx"><b>${t.ask}</b><small>${t.askS}</small></span>${LS("uni_seen") ? "" : `<span class="ubd">1</span>`}`;
    gr.innerHTML = `<span class="ugo">${OWL(true)}</span><b>Uni</b>${esc(t.greet)}<button type="button" data-gx aria-label="Close">✕</button>`;
  }
  launcher();
  new MutationObserver(launcher).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  const quiet = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (fab && !quiet) setTimeout(() => { fab.classList.add("hop"); }, 2000);
  if (!LS("uni_g") && !LS("uni_seen")) setTimeout(() => { if (!box.classList.contains("on")) gr.classList.add("on"); }, 6000);
  gr.addEventListener("click", e => { gr.classList.remove("on"); LS("uni_g", "1"); if (e.target.closest("[data-gx]")) { ev("Tắt lời chào"); return; } ev("Bấm lời chào"); if (!box.classList.contains("on")) toggle(); });
  function toggle() { const on = !box.classList.contains("on"); box.classList.toggle("on", on); if (on) { gr.classList.remove("on"); if (!LS("uni_seen")) { LS("uni_seen", "1"); launcher(); } draw(); ev("Mở khung chat"); setTimeout(() => { const i = box.querySelector("#uci"); if (i && matchMedia("(min-width:700px)").matches) i.focus(); }, 50); const p = document.getElementById("pop"); if (p) p.classList.remove("on"); } }
  document.addEventListener("click", e => { if (e.target.closest("#fab")) { e.preventDefault(); e.stopImmediatePropagation(); toggle(); } }, true);
  document.addEventListener("keydown", e => { if (e.key === "Escape" && box.classList.contains("on")) box.classList.remove("on"); });
})();
