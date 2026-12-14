/* Brambling.uk — hero Sound ID waveform */
(function () {
  "use strict";
  const prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // 0b. Hero live Sound ID waveform inside floating phone
  const heroWaveCanvas = document.getElementById("heroWaveCanvas");
  const heroSoundState = document.getElementById("heroSoundState");
  let heroWaveInView = true;
  let heroWavePhase = 0;
  let heroWaveLastTs = 0;

  if (heroWaveCanvas) {
    if (prefersReducedMotion && heroSoundState) {
      heroSoundState.textContent = "Offline ready";
    }
    const drawHeroWave = function (ts) {
      if (!heroWaveLastTs) heroWaveLastTs = ts;
      const dt = Math.min(48, ts - heroWaveLastTs);
      heroWaveLastTs = ts;

      if (heroWaveInView && !prefersReducedMotion && document.visibilityState === "visible") {
        heroWavePhase += dt * 0.0028;
      }

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = heroWaveCanvas.clientWidth || 220;
      const h = 46;
      if (heroWaveCanvas.width !== Math.round(w * dpr) || heroWaveCanvas.height !== Math.round(h * dpr)) {
        heroWaveCanvas.width = Math.round(w * dpr);
        heroWaveCanvas.height = Math.round(h * dpr);
      }

      const ctx = heroWaveCanvas.getContext("2d");
      if (ctx) {
        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, w, h);

        const styles = getComputedStyle(document.documentElement);
        const pine = styles.getPropertyValue("--pine").trim() || "#435b44";
        const moss = styles.getPropertyValue("--moss").trim() || "#5f7350";
        const rust = styles.getPropertyValue("--rust").trim() || "#964729";

        const bars = 34;
        const gap = w / bars;
        const mid = h / 2;

        for (let i = 0; i < bars; i++) {
          const norm = i / (bars - 1);
          const env = Math.sin(norm * Math.PI);
          const wave = Math.abs(Math.sin(i * 0.55 - heroWavePhase * 2.1) * Math.cos(i * 0.23 + heroWavePhase * 0.9));
          const barH = Math.max(4, (4 + 34 * wave) * (0.28 + 0.72 * env));
          const x = i * gap + gap * 0.25;
          const bw = Math.max(2, gap * 0.48);
          const isPeak = wave > 0.72 && env > 0.55;
          ctx.fillStyle = isPeak ? rust : (i % 2 === 0 ? pine : moss);
          ctx.globalAlpha = 0.42 + 0.52 * env;
          ctx.beginPath();
          ctx.roundRect ? ctx.roundRect(x, mid - barH / 2, bw, barH, 2) : ctx.rect(x, mid - barH / 2, bw, barH);
          ctx.fill();
        }
        ctx.restore();
      }
      requestAnimationFrame(drawHeroWave);
    };

    if ("IntersectionObserver" in window) {
      const heroIo = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.target === heroWaveCanvas) heroWaveInView = entry.isIntersecting;
        });
      }, { threshold: 0.1 });
      heroIo.observe(heroWaveCanvas);
    }
    requestAnimationFrame(drawHeroWave);
  }
})();
