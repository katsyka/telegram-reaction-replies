/* Telegram iOS 26 (Liquid Glass) — Authentic Chat, Reaction, Menu & Profile Helpers */
(function (global) {
  const ICONS = {
    back: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>`,
    clip: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>`,
    stickerPeel: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M20.5 11.5c-4.5 0-8.5 4-8.5 8.5"/></svg>`,
    planeSend: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3.4 11.2L19.6 4.7c.8-.3 1.5.4 1.2 1.2l-6.5 16.2c-.3.8-1.4.8-1.7 0l-2.3-5.9a.9.9 0 0 0-.5-.5L3.9 13.4c-.8-.3-.8-1.9-.5-2.2z"/></svg>`,
    mic: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/></svg>`,
    checks: `<svg viewBox="0 0 18 12" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 6.5l3.1 3.1L10.6 2.8"/><path d="M6.8 6.5l3.1 3.1L16.2 2.8"/></svg>`,
    check: `<svg viewBox="0 0 14 12" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M2 6.5l3.1 3.1L11.5 2.8"/></svg>`,
    // Smooth outward curved Telegram iOS bubble tail (matches d315-chat.png)
    tail: `<svg class="tg-tail" viewBox="0 0 9 15" fill="currentColor"><path d="M9 0v15H0c3.4-.8 5.2-3.4 5.5-7.8V0H9z"/></svg>`,
    chevronDown: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>`,
    close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>`,
    reply: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M9 17l-5-5 5-5"/><path d="M20 18v-2a4 4 0 0 0-4-4H4"/></svg>`,
    copy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>`,
    trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M6 6l1 14a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-14"/></svg>`,
    signal: `<svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor"><rect x="1" y="7" width="3" height="4.5" rx="0.9"/><rect x="5.5" y="5" width="3" height="6.5" rx="0.9"/><rect x="10" y="2.8" width="3" height="8.7" rx="0.9"/><rect x="14.5" y="0.5" width="3" height="11" rx="0.9"/></svg>`,
    wifi: `<svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M1.5 4.2a9.8 9.8 0 0 1 13 0"/><path d="M4 7a6.2 6.2 0 0 1 8 0"/><circle cx="8" cy="10" r="1.2" fill="currentColor" stroke="none"/></svg>`,
    battery: `<svg width="26" height="12" viewBox="0 0 26 12" fill="none"><rect x="0.7" y="1" width="21.6" height="10" rx="3" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.2"/><rect x="2.6" y="2.8" width="17.8" height="6.4" rx="1.6" fill="currentColor"/><path d="M24 4.1v3.8a1.4 1.4 0 0 0 0-3.8z" fill="currentColor" fill-opacity="0.5"/></svg>`,
    phone: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.24.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.2 2.2z"/></svg>`,
    video: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M15 8v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2zm2 2.5l4-2.5v8l-4-2.5v-3z"/></svg>`,
    bell: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 22a2.2 2.2 0 0 0 2.2-2h-4.4A2.2 2.2 0 0 0 12 22zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4a1.5 1.5 0 0 0-3 0v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/></svg>`,
    more: `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="6" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="18" cy="12" r="2"/></svg>`,
    gift: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/></svg>`
  };

  const EMOJI_CODES = {
    "🤡": "1f921",
    "😭": "1f62d",
    "👍": "1f44d",
    "❤️": "2764-fe0f",
    "❤": "2764-fe0f",
    "🔥": "1f525",
    "💀": "1f480",
    "😂": "1f602",
    "🥰": "1f970",
    "👏": "1f44f"
  };

  function emoji(codeOrChar, size = 18, alt = "") {
    const code = EMOJI_CODES[codeOrChar] || codeOrChar;
    const label = alt || (EMOJI_CODES[codeOrChar] ? codeOrChar : "");
    return `<img class="tg-emoji" src="assets/emojis/${code}.png" width="${size}" height="${size}" alt="${escapeHtml(label)}" draggable="false" />`;
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderStatusBar(time = "9:41") {
    return `
      <div class="tg-statusbar">
        <div class="tg-status-time">${escapeHtml(time)}</div>
        <div class="tg-status-icons">${ICONS.signal}${ICONS.wifi}${ICONS.battery}</div>
      </div>
      <div class="tg-dynamic-island"></div>
    `;
  }

  function renderChatHeader({
    name = "Alex",
    status = "last seen recently",
    initials = "A",
    avatarGradient = "linear-gradient(145deg, #ff9f0a, #ff6b00)",
    avatarUrl = "",
    unread = 4
  } = {}) {
    const avatarInner = avatarUrl
      ? `<img class="tg-avatar-img" src="${escapeHtml(avatarUrl)}" alt="${escapeHtml(name)}" draggable="false" />`
      : escapeHtml(initials);
    return `
      <header class="tg-header">
        <div class="tg-header-back tg-glass" role="button" aria-label="Back">
          ${ICONS.back}
          ${unread ? `<span class="tg-unread-badge">${escapeHtml(unread)}</span>` : ""}
        </div>
        <div class="tg-header-center tg-glass">
          <div class="tg-header-title">${escapeHtml(name)}</div>
          <div class="tg-header-status">${escapeHtml(status)}</div>
        </div>
        <div class="tg-header-avatar" style="background:${avatarGradient}">${avatarInner}</div>
      </header>
    `;
  }

  function renderReactionPill(r) {
    const avatar = r.avatarInitial
      ? `<span class="tg-rxn-avatar" style="background:${r.avatarBg || "linear-gradient(145deg,#ff9f0a,#ff6b00)"}">${escapeHtml(r.avatarInitial)}</span>`
      : "";
    const count = r.count && !r.avatarInitial ? `<span class="tg-rxn-count">${escapeHtml(r.count)}</span>` : "";
    return `<span${r.id ? ` id="${escapeHtml(r.id)}"` : ""} class="tg-reaction" data-emoji="${escapeHtml(r.emoji)}">${emoji(r.emoji, 18)}${avatar}${count}</span>`;
  }

  function renderBubble({
    id = "",
    side = "in",
    text = "",
    time = "21:11",
    read = true,
    tail = true,
    reactions = [],
    customFooterLeft = "",
    quote = null,
    quoteHtmlOverride = "",
    extraClass = ""
  } = {}) {
    const quoteHtml = quoteHtmlOverride
      ? quoteHtmlOverride
      : quote
        ? `<div class="tg-quote"><div class="tg-quote-author">${escapeHtml(quote.author)}</div><div class="tg-quote-text">${escapeHtml(quote.text)}</div></div>`
        : "";
    const metaCheck = side === "out" ? (read ? ICONS.checks : ICONS.check) : "";
    const metaHtml = `<span class="tg-msg-meta">${escapeHtml(time)}${metaCheck}</span>`;

    let bodyHtml;
    if (customFooterLeft || reactions.length) {
      const leftHtml = customFooterLeft || `<div class="tg-reactions">${reactions.map(renderReactionPill).join("")}</div>`;
      bodyHtml = `
        ${quoteHtml}
        <div class="tg-msg-text">${escapeHtml(text)}</div>
        <div class="tg-bubble-footer">
          ${leftHtml}
          ${metaHtml}
        </div>
      `;
    } else {
      bodyHtml = `${quoteHtml}<span class="tg-msg-text">${escapeHtml(text)}</span>${metaHtml}`;
    }

    return `
      <div${id ? ` id="${escapeHtml(id)}"` : ""} class="tg-msg-row is-${side}${tail ? " has-tail" : ""}${extraClass ? " " + extraClass : ""}">
        <div class="tg-bubble">
          ${bodyHtml}
          ${tail ? ICONS.tail : ""}
        </div>
      </div>
    `;
  }

  function renderComposer({
    text = "",
    placeholder = "Message",
    mode = "mic"
  } = {}) {
    const isSend = mode === "send";
    return `
      <div class="tg-composer" id="tg-composer">
        <button class="tg-composer-btn tg-glass" type="button" aria-label="Attach" id="tg-attach-btn">${ICONS.clip}</button>
        <div class="tg-composer-capsule tg-glass" id="tg-composer-capsule">
          <div class="tg-composer-reply" id="tg-composer-reply">
            <div class="tg-composer-reply-bar"></div>
            <div class="tg-composer-reply-body">
              <div class="tg-composer-reply-title" id="tg-reply-title"></div>
              <div class="tg-composer-reply-text" id="tg-reply-text"></div>
            </div>
            <button class="tg-composer-reply-close" type="button" id="tg-reply-close" aria-label="Cancel">${ICONS.close}</button>
          </div>
          <div class="tg-composer-row">
            <input class="tg-composer-input" id="tg-input" type="text" value="${escapeHtml(text)}" placeholder="${escapeHtml(placeholder)}" autocomplete="off" />
            <div class="tg-wave-text" id="tg-wave-text" aria-hidden="true"></div>
            <div class="tg-composer-sticker">${ICONS.stickerPeel}</div>
          </div>
        </div>
        <button class="tg-send-btn tg-glass${isSend ? " is-send" : ""}" type="button" aria-label="${isSend ? "Send" : "Voice"}" id="tg-send-btn">${isSend ? ICONS.planeSend : ICONS.mic}</button>
      </div>
    `;
  }

  function renderReactionBar(emojis = ["👍", "❤️", "🔥", "😭", "💀", "😂"]) {
    return `
      <div class="tg-reaction-bar-wrap" id="tg-reaction-bar-wrap">
        <div class="tg-reaction-bar" id="tg-reaction-bar">
          ${emojis
            .map(
              (e, i) =>
                `<button class="tg-reaction-opt" type="button" style="--i:${i}" data-emoji="${escapeHtml(e)}" id="tg-rxn-opt-${i}">${emoji(e, 30)}</button>`
            )
            .join("")}
          <button class="tg-reaction-more" type="button" aria-label="More">${ICONS.chevronDown}</button>
        </div>
        <span class="tg-rxn-tail-lg"></span>
        <span class="tg-rxn-tail-sm"></span>
      </div>
    `;
  }

  function renderProfileTopBar({ rightLabel = "Edit", backId = "tg-prof-back", rightId = "tg-prof-edit" } = {}) {
    return `
      <header class="tg-prof-topbar">
        <button class="tg-prof-glass-btn is-circle" id="${escapeHtml(backId)}" type="button" aria-label="Back">${ICONS.back}</button>
        <button class="tg-prof-glass-btn" id="${escapeHtml(rightId)}" type="button">${escapeHtml(rightLabel)}</button>
      </header>
    `;
  }

  function renderProfileActionGrid(items = [
    { icon: "phone", label: "call" },
    { icon: "video", label: "video" },
    { icon: "bell", label: "mute" },
    { icon: "more", label: "more" }
  ]) {
    return `
      <div class="tg-prof-actions">
        ${items
          .map((it) => `<button class="tg-prof-action" type="button">${ICONS[it.icon] || ""}<span>${escapeHtml(it.label)}</span></button>`)
          .join("")}
      </div>
    `;
  }

  function renderProfileInfoCard(rows = []) {
    return `
      <div class="tg-prof-card">
        ${rows
          .map(
            (r) => `
          <div class="tg-prof-row">
            <div class="tg-prof-row-label">${escapeHtml(r.label)}</div>
            <div class="tg-prof-row-value${r.accent ? " is-accent" : ""}">${escapeHtml(r.value)}</div>
          </div>`
          )
          .join("")}
      </div>
    `;
  }

  function stepSpring(state, target, stiffness = 260, damping = 18, dt = 1 / 60) {
    const clampedDt = Math.min(Math.max(dt, 0.0001), 0.033);
    const force = -stiffness * (state.x - target);
    const damper = -damping * state.v;
    state.v += (force + damper) * clampedDt;
    state.x += state.v * clampedDt;
    return state.x;
  }

  function isSpringSettled(state, target, eps = 0.08) {
    return Math.abs(state.x - target) < eps && Math.abs(state.v) < eps;
  }

  /**
   * Deterministic silky Apple/Telegram text wave reveal.
   * Sweeps each character in from blur + translateY + scale under RAF (safe for virtual-clock!).
   */
  function streamTextWave(containerEl, text, { staggerMs = 34, charDurationMs = 260, onStart = null } = {}) {
    if (!containerEl) return Promise.resolve();
    const chars = Array.from(text);
    containerEl.innerHTML = chars
      .map((ch) => `<span class="tg-wave-char" style="opacity:0;filter:blur(4px);transform:translateY(4px) scale(0.96)">${ch === " " ? "&nbsp;" : escapeHtml(ch)}</span>`)
      .join("");
    containerEl.classList.add("is-active");
    if (typeof onStart === "function") onStart();

    const spans = Array.from(containerEl.querySelectorAll(".tg-wave-char"));
    const totalMs = Math.max(0, chars.length - 1) * staggerMs + charDurationMs;

    return new Promise((resolve) => {
      const start = performance.now();
      function frame(now) {
        const elapsed = now - start;
        for (let i = 0; i < spans.length; i++) {
          const local = (elapsed - i * staggerMs) / charDurationMs;
          const p = Math.max(0, Math.min(1, local));
          const e = 1 - Math.pow(1 - p, 3);
          const s = spans[i];
          s.style.opacity = e.toFixed(3);
          s.style.filter = `blur(${((1 - e) * 4).toFixed(2)}px)`;
          s.style.transform = `translateY(${((1 - e) * 4.5).toFixed(2)}px) scale(${(0.96 + 0.04 * e).toFixed(3)})`;
        }
        if (elapsed >= totalMs) {
          resolve();
        } else {
          requestAnimationFrame(frame);
        }
      }
      requestAnimationFrame(frame);
    });
  }

  global.TgIOS = {
    ICONS,
    EMOJI_CODES,
    emoji,
    renderStatusBar,
    renderChatHeader,
    renderReactionPill,
    renderBubble,
    renderComposer,
    renderReactionBar,
    renderProfileTopBar,
    renderProfileActionGrid,
    renderProfileInfoCard,
    stepSpring,
    isSpringSettled,
    streamTextWave,
    escapeHtml
  };
})(window);
