/* Share card: draws a 1080x1350 (4:5) picture of the jar on a canvas so it can
   be shared or saved. All text comes from I18N (plain text, no zhuyin). */
(function () {
  const W = 1080;
  const H = 1350;
  const FONT = '"Nunito", "PingFang TC", "Microsoft JhengHei", system-ui, sans-serif';
  const SITE = "hsinhoyeh.github.io/smile-jar";

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function text(ctx, str, x, y, size, color, weight) {
    ctx.font = `${weight || 800} ${size}px ${FONT}`;
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(str, x, y);
  }

  // info: { name, avatar, count, goal, quests: [{ title, claimed, streak }] }
  function draw(canvas, info, opts) {
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    const t = (k, v) => I18N.t(k, v);

    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#ffe0b2");
    bg.addColorStop(1, "#b3e5fc");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    text(ctx, `🫙 ${t("appTitle")}`, W / 2, 110, 68, "#f4511e");
    const who = opts.hideName ? info.avatar : `${info.avatar} ${info.name}`;
    text(ctx, who, W / 2, 205, 76, "#2b2d42");

    // Jar
    const jx = 330, jy = 270, jw = 420, jh = 520, r = 70;
    const pct = Math.max(0, Math.min(1, info.count / info.goal));
    ctx.save();
    roundRect(ctx, jx, jy, jw, jh, r);
    ctx.fillStyle = "rgba(255,255,255,.75)";
    ctx.fill();
    ctx.clip();
    const fillH = jh * pct;
    const grad = ctx.createLinearGradient(0, jy + jh - fillH, 0, jy + jh);
    grad.addColorStop(0, "#ffd54f");
    grad.addColorStop(1, "#ffb060");
    ctx.fillStyle = grad;
    ctx.fillRect(jx, jy + jh - fillH, jw, fillH);
    // Emojis resting in the jar (at most 30, laid out bottom-up in rows).
    const n = Math.min(info.count, 30);
    ctx.font = `56px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const perRow = 6;
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / perRow);
      const col = i % perRow;
      const x = jx + 45 + col * 66 + (row % 2 ? 22 : 0);
      const y = jy + jh - 50 - row * 62;
      ctx.fillText(info.avatar, x, y);
    }
    ctx.restore();
    roundRect(ctx, jx, jy, jw, jh, r);
    ctx.lineWidth = 12;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();

    text(ctx, t("smilesOfGoal", { count: info.count, goal: info.goal }), W / 2, 870, 70, "#2b2d42");
    // Progress bar
    roundRect(ctx, 240, 925, 600, 28, 14);
    ctx.fillStyle = "rgba(255,255,255,.8)";
    ctx.fill();
    if (pct > 0) {
      roundRect(ctx, 240, 925, Math.max(28, 600 * pct), 28, 14);
      ctx.fillStyle = "#ff8a3d";
      ctx.fill();
    }

    // Today's quests
    let y = 1040;
    info.quests.forEach((q) => {
      const line = `${q.claimed ? "✅" : "⚪"} ${q.title}` + (q.streak > 1 ? `  🔥${q.streak}` : "");
      text(ctx, line, W / 2, y, 48, q.claimed ? "#2fa850" : "#5c6178", 700);
      y += 78;
    });

    text(ctx, SITE, W / 2, H - 60, 34, "#5c6178", 700);
  }

  async function toBlob(canvas) {
    return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  }

  window.ShareCard = { draw, toBlob };
})();
