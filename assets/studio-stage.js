/* Studio Stage — Camera rig & t.me/designers Hollow Periwinkle Touch Ring */
(function (global) {
  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function easeOutBack(t) {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, Math.max(0, ms)));
  }

  function rafTween(durationMs, onUpdate, easeFn = easeInOutCubic) {
    return new Promise((resolve) => {
      if (durationMs <= 0) {
        onUpdate(1, 1);
        resolve();
        return;
      }
      const start = performance.now();
      function tick(now) {
        const raw = (now - start) / durationMs;
        const p = raw >= 1 ? 1 : Math.max(0, raw);
        onUpdate(easeFn(p), p);
        if (p >= 1) resolve();
        else requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  function initStudioStage(options = {}) {
    const params = new URLSearchParams(window.location.search);
    const isStudio = params.get("studio") === "1" || options.forceStudio === true;
    const aspect = params.get("aspect") || options.aspect || "1:1";
    const theme = params.get("theme") || options.theme || "light";
    const backdrop = params.get("backdrop") || options.backdrop || "";

    const screen = document.querySelector(".tg-screen");
    if (!screen) throw new Error("StudioStage: .tg-screen element not found");
    screen.setAttribute("data-theme", theme);
    document.body.setAttribute("data-theme", theme);

    if (!isStudio) {
      document.body.classList.add("is-interactive");
      const frame = document.createElement("div");
      frame.className = "studio-phone-frame";
      const bezel = document.createElement("div");
      bezel.className = "studio-phone-bezel";
      screen.parentNode.insertBefore(frame, screen);
      frame.appendChild(bezel);
      bezel.appendChild(screen);
      const fitInteractive = () => {
        const s = Math.min((window.innerWidth - 48) / 420, (window.innerHeight - 64) / 879, 1);
        frame.style.transform = `scale(${s.toFixed(4)})`;
      };
      fitInteractive();
      window.addEventListener("resize", fitInteractive);
      return { isStudio: false, aspect, theme, baseScale: 1 };
    }

    document.body.classList.add("is-studio");

    const stage = document.createElement("div");
    stage.className = "studio-stage";
    stage.setAttribute("data-aspect", aspect);
    stage.setAttribute("data-theme", theme);
    if (backdrop) stage.setAttribute("data-backdrop", backdrop);

    const cameraEl = document.createElement("div");
    cameraEl.className = "studio-camera";

    const frame = document.createElement("div");
    frame.className = "studio-phone-frame";

    const bezel = document.createElement("div");
    bezel.className = "studio-phone-bezel";

    screen.parentNode.insertBefore(stage, screen);
    stage.appendChild(cameraEl);
    cameraEl.appendChild(frame);
    frame.appendChild(bezel);
    bezel.appendChild(screen);

    const cursorEl = document.createElement("div");
    cursorEl.className = "studio-cursor";
    stage.appendChild(cursorEl);

    // Bold t.me/designers framing: phone fills ~89% of 1080px height at base (1.09 * 879 = 958px)
    const baseScale = aspect === "9:16" ? 1.92 : 1.09;
    const camState = { scale: 1, tx: 0, ty: 0, joltY: 0 };

    function applyCamera() {
      const s = baseScale * camState.scale;
      cameraEl.style.transform = `translate3d(${camState.tx.toFixed(2)}px, ${(camState.ty + camState.joltY).toFixed(2)}px, 0) scale(${s.toFixed(4)})`;
    }
    applyCamera();

    const StudioCamera = {
      focus(nx = 0.5, ny = 0.5, zoom = 1.44, durationMs = 700) {
        const fromScale = camState.scale;
        const fromTx = camState.tx;
        const fromTy = camState.ty;
        const targetTx = -(nx - 0.5) * 393 * baseScale * zoom * 0.78;
        const targetTy = -(ny - 0.5) * 852 * baseScale * zoom * 0.78;
        return rafTween(durationMs, (e) => {
          camState.scale = fromScale + (zoom - fromScale) * e;
          camState.tx = fromTx + (targetTx - fromTx) * e;
          camState.ty = fromTy + (targetTy - fromTy) * e;
          applyCamera();
        });
      },
      reset(durationMs = 760) {
        const fromScale = camState.scale;
        const fromTx = camState.tx;
        const fromTy = camState.ty;
        return rafTween(durationMs, (e) => {
          camState.scale = fromScale + (1 - fromScale) * e;
          camState.tx = fromTx + (0 - fromTx) * e;
          camState.ty = fromTy + (0 - fromTy) * e;
          applyCamera();
        });
      },
      jolt(intensityPx = 8, durationMs = 320) {
        return rafTween(
          durationMs,
          (_, p) => {
            const decay = Math.exp(-p * 6.5);
            camState.joltY = Math.sin(p * Math.PI * 5) * intensityPx * decay;
            applyCamera();
          },
          (t) => t
        ).then(() => {
          camState.joltY = 0;
          applyCamera();
        });
      }
    };

    // Hollow ring state (pops in on tap/grab, fades out cleanly on release)
    const ring = { x: 540, y: 540, scale: 1, opacity: 0, down: false, target: null };

    function renderRing() {
      cursorEl.style.opacity = ring.opacity.toFixed(3);
      cursorEl.style.transform = `translate3d(${ring.x.toFixed(2)}px, ${ring.y.toFixed(2)}px, 0) scale(${ring.scale.toFixed(3)})`;
    }

    function dispatchPointer(type, target, clientX, clientY, buttons = 0) {
      const el = target || document.elementFromPoint(clientX, clientY) || screen;
      el.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          cancelable: true,
          pointerId: 1,
          pointerType: "touch",
          isPrimary: true,
          clientX,
          clientY,
          screenX: clientX,
          screenY: clientY,
          button: 0,
          buttons
        })
      );
      const mouseMap = { pointerdown: "mousedown", pointermove: "mousemove", pointerup: "mouseup" };
      if (mouseMap[type]) {
        el.dispatchEvent(
          new MouseEvent(mouseMap[type], {
            bubbles: true,
            cancelable: true,
            clientX,
            clientY,
            button: 0,
            buttons
          })
        );
      }
    }

    function getElementCenter(selectorOrEl) {
      const el = typeof selectorOrEl === "string" ? document.querySelector(selectorOrEl) : selectorOrEl;
      if (!el) throw new Error(`StudioCursor: element not found (${selectorOrEl})`);
      const r = el.getBoundingClientRect();
      return { el, x: r.left + r.width / 2, y: r.top + r.height / 2, rect: r };
    }

    function screenToClient(px, py) {
      const r = screen.getBoundingClientRect();
      const s = r.width / 393;
      return { x: r.left + px * s, y: r.top + py * s };
    }

    const StudioCursor = {
      screenToClient,
      setPosition(x, y) {
        ring.x = x;
        ring.y = y;
        renderRing();
      },
      show(x, y) {
        if (typeof x === "number" && typeof y === "number") {
          ring.x = x;
          ring.y = y;
        }
        ring.opacity = 1;
        ring.scale = 0.9;
        renderRing();
      },
      hide() {
        ring.opacity = 0;
        renderRing();
      },
      async grabAt(x, y, targetEl = null) {
        ring.x = x;
        ring.y = y;
        ring.down = true;
        ring.target = targetEl || document.elementFromPoint(x, y);
        await rafTween(
          150,
          (e) => {
            ring.opacity = e;
            ring.scale = 1.28 - 0.38 * e;
            renderRing();
          },
          easeOutCubic
        );
        dispatchPointer("pointerdown", ring.target, ring.x, ring.y, 1);
      },
      async releaseFade() {
        const el = ring.target || document.elementFromPoint(ring.x, ring.y);
        ring.down = false;
        dispatchPointer("pointerup", el, ring.x, ring.y, 0);
        ring.target = null;
        await rafTween(
          190,
          (e) => {
            ring.scale = 0.9 + 0.3 * e;
            ring.opacity = 1 - e;
            renderRing();
          },
          easeOutCubic
        );
        ring.opacity = 0;
        renderRing();
      },
      async tapAt(x, y, holdMs = 150, targetEl = null) {
        const el = targetEl || document.elementFromPoint(x, y);
        ring.x = x;
        ring.y = y;
        ring.down = true;
        ring.target = el;
        await rafTween(
          135,
          (e) => {
            ring.opacity = e;
            ring.scale = 1.28 - 0.38 * e;
            renderRing();
          },
          easeOutCubic
        );
        dispatchPointer("pointerdown", el, x, y, 1);
        await sleep(holdMs);
        dispatchPointer("pointerup", el, x, y, 0);
        if (el) el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, clientX: x, clientY: y }));
        ring.down = false;
        ring.target = null;
        await rafTween(
          185,
          (e) => {
            ring.scale = 0.9 + 0.28 * e;
            ring.opacity = 1 - e;
            renderRing();
          },
          easeOutCubic
        );
        ring.opacity = 0;
        renderRing();
      },
      async tap(selectorOrEl, holdMs = 150) {
        const { el, x, y } = getElementCenter(selectorOrEl);
        await StudioCursor.tapAt(x, y, holdMs, el);
      },
      // Legacy helpers kept for older examples
      moveTo(x, y, durationMs = 400) {
        const fx = ring.x;
        const fy = ring.y;
        return rafTween(durationMs, (e) => {
          ring.x = fx + (x - fx) * e;
          ring.y = fy + (y - fy) * e;
          renderRing();
        });
      },
      press(targetEl = null) {
        ring.down = true;
        ring.target = targetEl || document.elementFromPoint(ring.x, ring.y);
        ring.opacity = 1;
        ring.scale = 0.9;
        renderRing();
        dispatchPointer("pointerdown", ring.target, ring.x, ring.y, 1);
      },
      release() {
        const el = ring.target || document.elementFromPoint(ring.x, ring.y);
        ring.down = false;
        dispatchPointer("pointerup", el, ring.x, ring.y, 0);
        ring.target = null;
      }
    };

    global.StudioCamera = StudioCamera;
    global.StudioCursor = StudioCursor;
    global.StudioUtils = { sleep, rafTween, easeInOutCubic, easeOutCubic, easeOutBack };
    return { isStudio: true, aspect, theme, baseScale };
  }

  global.initStudioStage = initStudioStage;
})(window);
