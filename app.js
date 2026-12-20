/* Reply on Reaction + Reaction on Reaction (Concept 08 · Liquid Glass Metaball)
 * Fully interactive Telegram iOS 26 Light Mode prototype:
 * - Click/hold any reaction pill to react ON the reaction or reply directly to it
 * - Click any other message to add a reaction first, then interact with it
 * - Tap a budded metaball droplet to see who reacted to the reaction
 * - Type in the composer and press Enter or tap Send
 */
(function () {
  initStudioStage({ theme: "light" });

  document.getElementById("tg-statusbar-slot").innerHTML = TgIOS.renderStatusBar("9:41");
  document.getElementById("tg-header-slot").innerHTML = TgIOS.renderChatHeader({
    name: "Alex",
    status: "last seen recently",
    initials: "A",
    avatarGradient: "linear-gradient(145deg, #ff9f0a 0%, #ff6b00 100%)",
    avatarUrl: "assets/avatar-alex.jpg",
    unread: 4
  });
  document.getElementById("tg-composer-slot").innerHTML = TgIOS.renderComposer({
    text: "",
    placeholder: "Message",
    mode: "mic"
  });
  document.getElementById("rxn-bar-slot").innerHTML = TgIOS.renderReactionBar(["👍", "❤️", "🔥", "😭", "💀", "😂"]);

  const ctxReplyBtn = document.getElementById("ctx-reply-btn");
  const ctxCopyBtn = document.getElementById("ctx-copy-btn");
  const ctxRemoveBtn = document.getElementById("ctx-remove-btn");
  const menuHeader = document.getElementById("rxn-menu-header");
  const contextMenu = document.getElementById("rxn-context-menu");
  const tooltipEl = document.getElementById("mb-tooltip");
  ctxReplyBtn.innerHTML = `${TgIOS.ICONS.reply}<span>Reply to Reaction</span>`;
  ctxCopyBtn.innerHTML = `${TgIOS.ICONS.copy}<span>Copy Emoji</span>`;
  ctxRemoveBtn.innerHTML = `${TgIOS.ICONS.trash}<span>Remove Reaction</span>`;

  const screenEl = document.getElementById("tg-screen");
  const chatBody = document.getElementById("tg-chat-body");
  const backdrop = document.getElementById("rxn-backdrop");
  const overlay = document.getElementById("rxn-overlay");
  const liftedWrap = document.getElementById("lifted-msg-wrap");
  const replyBar = document.getElementById("tg-composer-reply");
  const replyTitle = document.getElementById("tg-reply-title");
  const replyText = document.getElementById("tg-reply-text");
  const replyClose = document.getElementById("tg-reply-close");
  const inputEl = document.getElementById("tg-input");
  const waveEl = document.getElementById("tg-wave-text");
  const sendBtn = document.getElementById("tg-send-btn");

  const messages = [
    { id: "msg-1", side: "in", text: "you're not running tomorrow morning right", time: "21:08", read: true, reaction: null },
    { id: "msg-2", side: "out", text: "7am sharp, already set 3 alarms", time: "21:09", read: true, reaction: null },
    { id: "msg-3", side: "in", text: "you said that last week too", time: "21:10", read: true, reaction: null },
    {
      id: "msg-4",
      side: "out",
      text: "this time is different i bought new shoes",
      time: "21:11",
      read: true,
      reaction: {
        emoji: "🤡",
        reactor: "Alex",
        avatarInitial: "A",
        avatarUrl: "assets/avatar-alex.jpg",
        avatarBg: "linear-gradient(145deg, #ff9f0a 0%, #ff6b00 100%)",
        reactedAt: "21:11",
        subEmoji: null
      }
    }
  ];

  const metaballSprings = new Map();
  let activeMsgId = "msg-4";
  let overlayMode = "reaction"; // "reaction" | "message"
  let replyingTo = null; // { msgId, reactor, emoji, text }
  let overlayOpen = false;
  let tooltipTimer = null;
  let msgSeq = 5;

  function getMsg(id) {
    return messages.find((m) => m.id === id);
  }

  function metaballPathD(p) {
    const k = Math.max(0, p);
    if (k <= 0.01) {
      return "M 14,0 L 38,0 A 14,14 0 0 1 38,28 L 14,28 A 14,14 0 0 1 14,0 Z";
    }
    const x1 = 38;
    const x2 = x1 + 36 * k;
    const r2 = Math.max(11, 14 - 0.5 * Math.min(k, 1));
    const y2Top = 14 - r2;
    const y2Bot = 14 + r2;
    const mx = (x1 + x2) * 0.5;
    const span = x2 - x1;
    const waist = 7.8 * Math.min(k, 1.15);
    const wt = waist;
    const wb = 28 - waist;
    const c1 = x1 + span * 0.36;
    const c2 = x2 - span * 0.36;
    return [
      "M 14,0",
      `L ${x1},0`,
      `C ${c1.toFixed(2)},0 ${(mx - 1.5).toFixed(2)},${wt.toFixed(2)} ${mx.toFixed(2)},${wt.toFixed(2)}`,
      `C ${(mx + 1.5).toFixed(2)},${wt.toFixed(2)} ${c2.toFixed(2)},${y2Top.toFixed(2)} ${x2.toFixed(2)},${y2Top.toFixed(2)}`,
      `A ${r2.toFixed(2)},${r2.toFixed(2)} 0 0 1 ${x2.toFixed(2)},${y2Bot.toFixed(2)}`,
      `C ${c2.toFixed(2)},${y2Bot.toFixed(2)} ${(mx + 1.5).toFixed(2)},${wb.toFixed(2)} ${mx.toFixed(2)},${wb.toFixed(2)}`,
      `C ${(mx - 1.5).toFixed(2)},${wb.toFixed(2)} ${c1.toFixed(2)},28 ${x1},28`,
      "L 14,28",
      "A 14,14 0 0 1 14,0 Z"
    ].join(" ");
  }

  function renderMetaballMarkup(idPrefix, rxn, isMain = false) {
    const subImg = rxn.subEmoji ? TgIOS.emoji(rxn.subEmoji, 18) : "";
    const sparkles = isMain
      ? `<span class="mb-sparkle" id="${idPrefix}-sp-0" style="background:#4fa64b"></span><span class="mb-sparkle" id="${idPrefix}-sp-1" style="background:#38a3ff"></span><span class="mb-sparkle" id="${idPrefix}-sp-2" style="background:#4fa64b"></span><span class="mb-sparkle" id="${idPrefix}-sp-3" style="background:#38a3ff"></span><span class="mb-sparkle" id="${idPrefix}-sp-4" style="background:#74c96d"></span>`
      : "";
    return `
      <div class="tg-metaball-rxn" id="${idPrefix}-metaball" style="width:${rxn.subEmoji ? 88 : 52}px">
        <svg class="tg-metaball-svg" viewBox="0 0 92 28" aria-hidden="true">
          <defs>
            <linearGradient id="${idPrefix}-mb-grad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="rgba(92, 184, 88, 0.25)" />
              <stop offset="100%" stop-color="rgba(60, 146, 58, 0.17)" />
            </linearGradient>
          </defs>
          <path id="${idPrefix}-mb-path" class="tg-metaball-path" d="${metaballPathD(rxn.subEmoji ? 1 : 0)}" fill="url(#${idPrefix}-mb-grad)" stroke="rgba(255, 255, 255, 0.68)" stroke-width="0.85" />
          <path id="${idPrefix}-mb-sheen" d="" fill="none" stroke="rgba(255, 255, 255, 0.62)" stroke-width="1.0" stroke-linecap="round" opacity="0" />
        </svg>
        <div class="tg-metaball-content">
          <div class="tg-metaball-base">
            ${TgIOS.emoji(rxn.emoji, 18)}
            <span class="tg-rxn-avatar" style="background:${rxn.avatarBg}">${rxn.avatarUrl ? `<img class="tg-avatar-img" src="${TgIOS.escapeHtml(rxn.avatarUrl)}" alt="${TgIOS.escapeHtml(rxn.reactor)}" draggable="false" />` : TgIOS.escapeHtml(rxn.avatarInitial)}</span>
          </div>
          <div class="tg-metaball-sub" id="${idPrefix}-mb-sub" style="opacity:${rxn.subEmoji ? 1 : 0};transform:scale(${rxn.subEmoji ? 1 : 0.2})">${subImg}</div>
        </div>
        ${sparkles}
      </div>
    `;
  }

  function applyMetaballFrame(idPrefix, p, subEmoji) {
    const wrap = document.getElementById(`${idPrefix}-metaball`);
    const pathEl = document.getElementById(`${idPrefix}-mb-path`);
    const sheenEl = document.getElementById(`${idPrefix}-mb-sheen`);
    const subEl = document.getElementById(`${idPrefix}-mb-sub`);
    if (!wrap || !pathEl || !subEl) return;

    const k = Math.max(0, p);
    wrap.style.width = `${(52 + 36 * k).toFixed(1)}px`;
    pathEl.setAttribute("d", metaballPathD(k));

    if (k > 0.15) {
      const mx = 38 + 18 * k;
      sheenEl.setAttribute(
        "d",
        `M ${(mx - 8).toFixed(1)},${(7.8 * Math.min(k, 1.1) + 1.4).toFixed(1)} Q ${mx.toFixed(1)},${(7.8 * Math.min(k, 1.1) + 0.6).toFixed(1)} ${(mx + 8).toFixed(1)},${(7.8 * Math.min(k, 1.1) + 1.4).toFixed(1)}`
      );
      sheenEl.setAttribute("opacity", Math.min(0.65, (k - 0.15) * 0.9).toFixed(3));
    } else {
      sheenEl.setAttribute("opacity", "0");
    }

    if (subEmoji) {
      const img = subEl.querySelector("img");
      const wantSrc = `assets/emojis/${TgIOS.EMOJI_CODES[subEmoji] || subEmoji}.png`;
      if (!img || !img.getAttribute("src").endsWith(wantSrc)) {
        subEl.innerHTML = TgIOS.emoji(subEmoji, 18);
      }
      const xShift = (k - 1) * 36;
      const sc = Math.max(0.15, Math.min(1.12, (k - 0.22) / 0.72));
      subEl.style.opacity = Math.max(0, Math.min(1, (k - 0.2) / 0.45)).toFixed(3);
      subEl.style.transform = `translate3d(${xShift.toFixed(1)}px, 0, 0) scale(${sc.toFixed(3)})`;
    } else {
      subEl.style.opacity = "0";
      subEl.style.transform = "scale(0.2)";
    }
  }

  function burstSparkles(idPrefix) {
    const vectors = [
      { x: 18, y: -15, s: 1.0 },
      { x: 22, y: 2, s: 0.85 },
      { x: 14, y: 18, s: 0.9 },
      { x: -2, y: -18, s: 0.8 },
      { x: 4, y: 19, s: 0.75 }
    ];
    const els = vectors.map((_, i) => document.getElementById(`${idPrefix}-sp-${i}`)).filter(Boolean);
    if (!els.length) return;
    const start = performance.now();
    const dur = 440;
    function frame(now) {
      const p = Math.min(1, (now - start) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      const fade = p < 0.25 ? p / 0.25 : 1 - (p - 0.25) / 0.75;
      els.forEach((el, i) => {
        const v = vectors[i];
        el.style.opacity = Math.max(0, fade * 0.9).toFixed(3);
        el.style.transform = `translate3d(${(v.x * e).toFixed(1)}px, ${(v.y * e).toFixed(1)}px, 0) scale(${(v.s * (1 - 0.45 * p)).toFixed(2)})`;
      });
      if (p < 1) requestAnimationFrame(frame);
      else els.forEach((el) => { el.style.opacity = "0"; });
    }
    requestAnimationFrame(frame);
  }

  function showTooltip(msgId, anchorEl) {
    const msg = getMsg(msgId);
    if (!msg || !msg.reaction || !msg.reaction.subEmoji) return;
    clearTimeout(tooltipTimer);
    tooltipEl.innerHTML = `<span>You reacted</span>${TgIOS.emoji(msg.reaction.subEmoji, 14)}<span>to ${TgIOS.escapeHtml(msg.reaction.reactor)}’s</span>${TgIOS.emoji(msg.reaction.emoji, 14)}`;
    const sr = screenEl.getBoundingClientRect();
    const ar = anchorEl.getBoundingClientRect();
    const scale = sr.width / 393 || 1;
    const cx = Math.max(115, Math.min(278, (ar.left + ar.width / 2 - sr.left) / scale));
    const cy = Math.max(120, (ar.top - sr.top) / scale);
    tooltipEl.style.left = `${cx.toFixed(1)}px`;
    tooltipEl.style.top = `${cy.toFixed(1)}px`;
    tooltipEl.classList.add("is-visible");
    tooltipTimer = setTimeout(() => tooltipEl.classList.remove("is-visible"), 2100);
  }

  let lastNow = performance.now();
  function tick(now) {
    const dt = Math.min(Math.max((now - lastNow) / 1000, 0.001), 0.033);
    lastNow = now;
    for (const [msgId, sp] of metaballSprings.entries()) {
      const msg = getMsg(msgId);
      if (!msg || !msg.reaction) continue;
      if (Math.abs(sp.x - sp.target) > 0.002 || Math.abs(sp.v) > 0.005) {
        TgIOS.stepSpring(sp, sp.target, 175, 13.5, dt);
        applyMetaballFrame(`mb-${msgId}`, sp.x, msg.reaction.subEmoji);
      }
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  function renderBubbleFor(msg, extraClass = "") {
    const quoteHtmlOverride = msg.quote
      ? `<div class="tg-quote"><div class="tg-quote-author"><span>${TgIOS.escapeHtml(msg.quote.reactor)} · reacted</span>${TgIOS.emoji(msg.quote.emoji, 13)}</div><div class="tg-quote-text">${TgIOS.escapeHtml(msg.quote.text)}</div></div>`
      : "";
    const customFooterLeft = msg.reaction ? renderMetaballMarkup(`mb-${msg.id}`, msg.reaction, true) : "";
    return TgIOS.renderBubble({
      id: msg.id,
      side: msg.side,
      text: msg.text,
      time: msg.time,
      read: msg.read,
      tail: true,
      customFooterLeft,
      quoteHtmlOverride,
      extraClass
    });
  }

  function renderAllMessages() {
    chatBody.innerHTML = [`<div class="tg-date-pill">Today</div>`, ...messages.map((m) => renderBubbleFor(m))].join("");
    messages.forEach((m) => bindMessageEvents(m.id));
  }

  function updateMessageDom(msgId) {
    const msg = getMsg(msgId);
    const oldEl = document.getElementById(msgId);
    if (!msg || !oldEl) return;
    const wrap = document.createElement("div");
    wrap.innerHTML = renderBubbleFor(msg);
    const nextEl = wrap.firstElementChild;
    oldEl.replaceWith(nextEl);
    bindMessageEvents(msgId);
  }

  function bindMessageEvents(msgId) {
    const row = document.getElementById(msgId);
    if (!row) return;
    const pill = document.getElementById(`mb-${msgId}-metaball`);
    let pressTimer = null;

    if (pill) {
      pill.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        clearTimeout(pressTimer);
        pressTimer = setTimeout(() => openReactionOverlay(msgId, "reaction"), 280);
      });
      pill.addEventListener("pointerup", () => clearTimeout(pressTimer));
      pill.addEventListener("pointercancel", () => clearTimeout(pressTimer));
      pill.addEventListener("click", (e) => {
        e.stopPropagation();
        const msg = getMsg(msgId);
        // If user clicks specifically on the budded right droplet, show who reacted tooltip
        const pr = pill.getBoundingClientRect();
        if (msg && msg.reaction && msg.reaction.subEmoji && e.clientX - pr.left > pr.width * 0.62) {
          showTooltip(msgId, pill);
          return;
        }
        if (!overlayOpen) openReactionOverlay(msgId, "reaction");
      });
    }

    const bubble = row.querySelector(".tg-bubble");
    if (bubble) {
      bubble.addEventListener("click", () => {
        if (!overlayOpen) openReactionOverlay(msgId, "message");
      });
    }
  }

  function updateSendButton(forceSend = null) {
    const hasText = forceSend !== null ? forceSend : inputEl.value.trim().length > 0;
    const wasSend = sendBtn.classList.contains("is-send");
    sendBtn.classList.toggle("is-send", hasText);
    sendBtn.innerHTML = hasText ? TgIOS.ICONS.planeSend : TgIOS.ICONS.mic;
    sendBtn.setAttribute("aria-label", hasText ? "Send" : "Voice");
    if (hasText && !wasSend) {
      sendBtn.classList.remove("is-morph-pop");
      void sendBtn.offsetWidth;
      sendBtn.classList.add("is-morph-pop");
    }
  }

  function openReactionOverlay(msgId = "msg-4", mode = "reaction") {
    const msg = getMsg(msgId);
    if (!msg) return;
    activeMsgId = msgId;
    overlayMode = mode === "reaction" && msg.reaction ? "reaction" : "message";
    overlayOpen = true;
    tooltipEl.classList.remove("is-visible");

    overlay.classList.toggle("is-in-mode", msg.side === "in");
    if (overlayMode === "reaction") {
      menuHeader.innerHTML = `<span>${TgIOS.escapeHtml(msg.reaction.reactor)} reacted</span>${TgIOS.emoji(msg.reaction.emoji, 15)}<span>· ${msg.reaction.reactedAt}</span>`;
      ctxReplyBtn.innerHTML = `${TgIOS.ICONS.reply}<span>Reply to Reaction</span>`;
      ctxCopyBtn.innerHTML = `${TgIOS.ICONS.copy}<span>Copy Emoji</span>`;
      ctxRemoveBtn.innerHTML = `${TgIOS.ICONS.trash}<span>Remove Reaction</span>`;
      contextMenu.style.display = "";
    } else {
      contextMenu.style.display = "none";
    }

    const liftedFooter = msg.reaction ? renderMetaballMarkup("lifted", msg.reaction, false) : "";
    const liftedQuote = msg.quote
      ? `<div class="tg-quote"><div class="tg-quote-author"><span>${TgIOS.escapeHtml(msg.quote.reactor)} · reacted</span>${TgIOS.emoji(msg.quote.emoji, 13)}</div><div class="tg-quote-text">${TgIOS.escapeHtml(msg.quote.text)}</div></div>`
      : "";
    liftedWrap.innerHTML = TgIOS.renderBubble({
      side: msg.side,
      text: msg.text,
      time: msg.time,
      read: msg.read,
      tail: true,
      customFooterLeft: liftedFooter,
      quoteHtmlOverride: liftedQuote
    });
    if (msg.reaction) {
      applyMetaballFrame("lifted", msg.reaction.subEmoji ? 1 : 0, msg.reaction.subEmoji);
    }

    document.querySelectorAll(".tg-reaction-opt").forEach((b) => b.classList.remove("is-popped"));
    ctxReplyBtn.classList.remove("is-active");

    backdrop.classList.add("is-open");
    overlay.classList.add("is-open");
  }

  function closeReactionOverlay() {
    overlayOpen = false;
    backdrop.classList.remove("is-open");
    overlay.classList.remove("is-open");
  }

  function attachReaction(emojiChar) {
    const msg = getMsg(activeMsgId);
    if (!msg) return;
    closeReactionOverlay();

    if (overlayMode === "message" || !msg.reaction) {
      msg.reaction = {
        emoji: emojiChar,
        reactor: "You",
        avatarInitial: "Y",
        avatarBg: "linear-gradient(145deg, #3b96f5 0%, #1d70d8 100%)",
        reactedAt: "21:12",
        subEmoji: null
      };
      updateMessageDom(msg.id);
      return;
    }

    msg.reaction.subEmoji = emojiChar;
    const sp = { x: 0, v: 1.6, target: 1 };
    metaballSprings.set(msg.id, sp);
    setTimeout(() => burstSparkles(`mb-${msg.id}`), 180);
  }

  function openReplyToReaction() {
    const msg = getMsg(activeMsgId);
    if (!msg || !msg.reaction) return;
    replyingTo = {
      msgId: msg.id,
      reactor: msg.reaction.reactor,
      emoji: msg.reaction.emoji,
      text: msg.text
    };
    closeReactionOverlay();
    replyTitle.innerHTML = `<span>Reply to ${TgIOS.escapeHtml(replyingTo.reactor)}’s</span>${TgIOS.emoji(replyingTo.emoji, 14)}`;
    replyText.textContent = replyingTo.text;
    replyBar.classList.add("is-open");
    chatBody.style.paddingBottom = "128px";
  }

  function closeReplyBar() {
    replyingTo = null;
    replyBar.classList.remove("is-open");
    chatBody.style.paddingBottom = "";
  }

  function sendMessage() {
    const text = inputEl.value.trim();
    if (!text) return;
    const newMsg = {
      id: `msg-${msgSeq++}`,
      side: "out",
      text,
      time: "21:12",
      read: false,
      reaction: null,
      quote: replyingTo ? { ...replyingTo } : null
    };
    messages.push(newMsg);

    const wrap = document.createElement("div");
    wrap.innerHTML = renderBubbleFor(newMsg, "is-new");
    const row = wrap.firstElementChild;
    row.style.opacity = "0";
    row.style.transform = "translateY(28px) scale(0.94)";
    chatBody.appendChild(row);
    bindMessageEvents(newMsg.id);

    inputEl.value = "";
    inputEl.classList.remove("is-hidden-for-wave");
    if (waveEl) {
      waveEl.classList.remove("is-active");
      waveEl.innerHTML = "";
    }
    updateSendButton(false);
    closeReplyBar();

    requestAnimationFrame(() => {
      row.style.opacity = "1";
      row.style.transform = "translateY(0) scale(1)";
    });

    setTimeout(() => {
      newMsg.read = true;
      const meta = row.querySelector(".tg-msg-meta");
      if (meta) meta.innerHTML = `21:12${TgIOS.ICONS.checks}`;
    }, 650);
  }

  backdrop.addEventListener("click", closeReactionOverlay);
  replyClose.addEventListener("click", closeReplyBar);
  inputEl.addEventListener("input", () => updateSendButton());
  inputEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      sendMessage();
    }
  });
  sendBtn.addEventListener("click", sendMessage);

  document.querySelectorAll(".tg-reaction-opt").forEach((btn) => {
    btn.addEventListener("click", () => {
      btn.classList.add("is-popped");
      attachReaction(btn.getAttribute("data-emoji"));
    });
  });

  ctxReplyBtn.addEventListener("click", () => {
    ctxReplyBtn.classList.add("is-active");
    openReplyToReaction();
  });

  ctxCopyBtn.addEventListener("click", closeReactionOverlay);
  ctxRemoveBtn.addEventListener("click", () => {
    const msg = getMsg(activeMsgId);
    if (msg && msg.reaction) {
      msg.reaction.subEmoji = null;
      const sp = metaballSprings.get(msg.id);
      if (sp) sp.target = 0;
      else applyMetaballFrame(`mb-${msg.id}`, 0, null);
    }
    closeReactionOverlay();
  });

  renderAllMessages();

  // Keep clean deterministic hooks for studio demo choreography
  window.ReactionDemo = {
    openReactionOverlay: () => openReactionOverlay("msg-4", "reaction"),
    attachSubReaction: (e) => {
      activeMsgId = "msg-4";
      overlayMode = "reaction";
      attachReaction(e);
    },
    openReplyToReaction: () => {
      activeMsgId = "msg-4";
      openReplyToReaction();
    },
    async revealDraftWave(str) {
      inputEl.classList.add("is-hidden-for-wave");
      inputEl.value = "";
      updateSendButton(true);
      await TgIOS.streamTextWave(waveEl, str, { staggerMs: 36, charDurationMs: 280 });
      inputEl.value = str;
      inputEl.classList.remove("is-hidden-for-wave");
      if (waveEl) {
        waveEl.classList.remove("is-active");
        waveEl.innerHTML = "";
      }
    },
    sendMessage
  };
})();
