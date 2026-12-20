/* Balanced 18s studio choreography (loaded only with ?studio=1) */
window.__runChoreography = async function () {
  const { sleep } = window.StudioUtils;

  // Beat 1 (0.0s – 2.0s): Calm full-frame Light Mode iPhone on pastel lilac-sky backdrop
  await sleep(2000);

  // Beat 2: Reaction on Reaction (08 · Liquid Glass Metaball)
  await window.StudioCamera.focus(0.56, 0.72, 1.42, 900);
  await sleep(400);

  await window.StudioCursor.tap("#mb-msg-4-metaball", 550);
  await sleep(1300);

  const cryingBtn = document.getElementById("tg-rxn-opt-3");
  cryingBtn.classList.add("is-popped");
  await window.StudioCursor.tap("#tg-rxn-opt-3", 260);

  // Unobstructed hold while Liquid Glass metaball buds out + sparkles
  await sleep(2400);

  // Beat 3: Reply on Reaction
  await window.StudioCursor.tap("#mb-msg-4-metaball", 500);
  await sleep(850);

  const replyBtn = document.getElementById("ctx-reply-btn");
  replyBtn.classList.add("is-active");
  await window.StudioCursor.tap("#ctx-reply-btn", 260);
  await sleep(850);

  // Silky wave text reveal while Send button morphs blue
  await window.ReactionDemo.revealDraftWave("bro why the clown");
  await sleep(650);

  await window.StudioCursor.tap("#tg-send-btn", 220);
  await sleep(220);

  // Beat 4: Smooth reset, single-check -> double-check read receipt, calm hold
  await window.StudioCamera.reset(900);
  await sleep(2100);
};
