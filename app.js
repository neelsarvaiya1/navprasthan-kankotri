(function () {
  const FULL_ADDRESS =
    "ઓફિસ નં. ૩૧૧, વિક્ટોરિયા અક્ષર (અક્ષરવાડીની સામે), વાઘાવાડી રોડ, ભાવનગર, ગુજરાત";

  const openingStage = document.getElementById("opening-stage");
  const curtainLeft = document.getElementById("curtain-left");
  const curtainRight = document.getElementById("curtain-right");
  const curtainCrest = document.getElementById("curtain-crest");
  const musicToggle = document.getElementById("music-toggle");
  const petalsLayer = document.getElementById("petals-layer");
  const toastEl = document.getElementById("toast");

  let toastTimer = null;
  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("is-shown");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove("is-shown");
    }, 2600);
  }

  function updateMusicUI(playing, needsTap = false) {
    musicToggle.classList.toggle("is-playing", playing);
    musicToggle.classList.toggle("needs-tap", needsTap && !playing);
    musicToggle.setAttribute("aria-pressed", String(playing));
  }

  function spawnAmbientElements() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (petalsLayer.childElementCount > 0) return;

    const colors = ["#e89c31", "#f3b95f", "#c95b42", "#ecc774"];
    for (let i = 0; i < 18; i += 1) {
      const petal = document.createElement("span");
      petal.className = "petal";
      petal.style.left = `${(i * 5.7 + (i % 3) * 2.1) % 98}%`;
      petal.style.backgroundColor = colors[i % colors.length];
      petal.style.animationDuration = `${10 + (i % 5) * 2.2}s`;
      petal.style.animationDelay = `${(i % 7) * 0.8}s`;
      petal.style.setProperty("--drift", `${(i % 2 === 0 ? 1 : -1) * (24 + (i % 4) * 14)}px`);
      petalsLayer.appendChild(petal);
    }

    for (let j = 0; j < 14; j += 1) {
      const sparkle = document.createElement("span");
      sparkle.className = "sparkle";
      sparkle.style.left = `${(j * 7.3 + 4) % 96}%`;
      sparkle.style.top = `${(j * 8.9 + 6) % 90}%`;
      sparkle.style.animationDelay = `${(j % 6) * 0.55}s`;
      petalsLayer.appendChild(sparkle);
    }
  }

  async function tryAutoStartMusic() {
    try {
      await window.devotionalMusic.start(true);
      if (window.devotionalMusic.ctx && window.devotionalMusic.ctx.state === "running") {
        updateMusicUI(true, false);
        return;
      }
    } catch (_) {
      // Browser autoplay policy blocked before gesture
    }

    updateMusicUI(false, true);

    const startOnFirstTouch = async () => {
      if (window.devotionalMusic.isPlaying) return;
      try {
        await window.devotionalMusic.start(true);
        updateMusicUI(true, false);
      } catch (_) {
        updateMusicUI(false, true);
      }
    };

    window.addEventListener("pointerdown", startOnFirstTouch, { once: true });
    window.addEventListener("keydown", startOnFirstTouch, { once: true });
  }

  function runOpeningSequence() {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !window.gsap) {
      openingStage.classList.add("is-done");
      spawnAmbientElements();
      return;
    }

    const tl = window.gsap.timeline({
      onComplete: () => {
        openingStage.classList.add("is-done");
        spawnAmbientElements();
      }
    });

    tl.from(curtainCrest, {
      scale: 0.88,
      autoAlpha: 0,
      duration: 0.55,
      ease: "power2.out"
    })
      .to(
        curtainCrest,
        {
          y: -18,
          scale: 1.04,
          autoAlpha: 0,
          duration: 0.42,
          ease: "power2.in"
        },
        "+=0.95"
      )
      .to(
        curtainLeft,
        {
          xPercent: -105,
          duration: 0.9,
          ease: "power3.inOut"
        },
        "<0.1"
      )
      .to(
        curtainRight,
        {
          xPercent: 105,
          duration: 0.9,
          ease: "power3.inOut"
        },
        "<"
      )
      .from(
        ".reveal-hero",
        {
          y: 18,
          autoAlpha: 0,
          stagger: 0.08,
          duration: 0.5,
          ease: "power2.out"
        },
        "-=0.45"
      )
      .from(
        ".reveal-arch",
        {
          y: 26,
          scale: 0.95,
          autoAlpha: 0,
          duration: 0.65,
          ease: "power3.out"
        },
        "-=0.35"
      )
      .from(
        ".reveal-gurus .guru-medallion",
        {
          y: 20,
          scale: 0.94,
          autoAlpha: 0,
          stagger: 0.14,
          duration: 0.55,
          ease: "power3.out"
        },
        "-=0.3"
      )
      .from(
        ".reveal-scroll",
        {
          y: 18,
          autoAlpha: 0,
          stagger: 0.1,
          duration: 0.55,
          ease: "power2.out"
        },
        "-=0.25"
      );
  }

  musicToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    const playing = window.devotionalMusic.toggle();
    updateMusicUI(playing, false);
  });

  const copyAddrBtn = document.getElementById("copy-address-btn");
  copyAddrBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(FULL_ADDRESS);
      showToast("ઓફિસનું સરનામું કોપી થઈ ગયું");
    } catch (_) {
      showToast("સરનામું: ઓફિસ નં. ૩૧૧, વિક્ટોરિયા અક્ષર, ભાવનગર");
    }
  });

  runOpeningSequence();
  tryAutoStartMusic();
})();
