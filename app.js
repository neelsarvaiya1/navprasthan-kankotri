(function () {
  const EVENT_START_ISO = "2026-12-14T10:00:00+05:30";
  const EVENT_END_ISO = "2026-12-14T14:00:00+05:30";
  const FULL_ADDRESS =
    "ઓફિસ નં. ૩૧૧, વિક્ટોરિયા અક્ષર (અક્ષરવાડીની સામે), વાઘાવાડી રોડ, ભાવનગર, ગુજરાત";

  const cover = document.getElementById("kankotri-cover");
  const openBtn = document.getElementById("open-invite-btn");
  const main = document.getElementById("kankotri-main");
  const musicToggle = document.getElementById("music-toggle");
  const musicLabel = document.getElementById("music-label");
  const petalsLayer = document.getElementById("petals-layer");
  const toastEl = document.getElementById("toast");

  const cdDays = document.getElementById("cd-days");
  const cdHours = document.getElementById("cd-hours");
  const cdMins = document.getElementById("cd-mins");
  const cdSecs = document.getElementById("cd-secs");

  const GUJ_DIGITS = ["૦", "૧", "૨", "૩", "૪", "૫", "૬", "૭", "૮", "૯"];
  function toGujaratiDigits(num) {
    return String(num)
      .padStart(2, "0")
      .replace(/\d/g, (d) => GUJ_DIGITS[Number(d)]);
  }

  let toastTimer = null;
  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("is-shown");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove("is-shown");
    }, 2600);
  }

  function updateMusicUI(playing) {
    musicToggle.classList.toggle("is-playing", playing);
    musicToggle.setAttribute("aria-pressed", String(playing));
    musicLabel.textContent = playing ? "સંગીત ચાલુ" : "સંગીત બંધ";
  }

  function spawnPetals() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (petalsLayer.childElementCount > 0) return;

    const colors = ["#e89c31", "#f3b95f", "#c95b42", "#d4a853"];
    for (let i = 0; i < 14; i += 1) {
      const petal = document.createElement("span");
      petal.className = "petal";
      petal.style.left = `${(i * 7.2 + (i % 3) * 2.5) % 98}%`;
      petal.style.backgroundColor = colors[i % colors.length];
      petal.style.animationDuration = `${11 + (i % 5) * 2.4}s`;
      petal.style.animationDelay = `${(i % 7) * 1.1}s`;
      petal.style.setProperty("--drift", `${(i % 2 === 0 ? 1 : -1) * (24 + (i % 4) * 14)}px`);
      petalsLayer.appendChild(petal);
    }
  }

  async function openInvitation() {
    cover.classList.add("is-opened");
    cover.setAttribute("aria-hidden", "true");
    main.classList.add("is-visible");
    spawnPetals();

    try {
      await window.devotionalMusic.start(true);
      updateMusicUI(true);
    } catch (_) {
      updateMusicUI(false);
    }
  }

  openBtn.addEventListener("click", openInvitation);

  musicToggle.addEventListener("click", () => {
    const playing = window.devotionalMusic.toggle();
    updateMusicUI(playing);
  });

  function updateCountdown() {
    const target = new Date(EVENT_START_ISO).getTime();
    const end = new Date(EVENT_END_ISO).getTime();
    const now = Date.now();
    const diff = target - now;

    if (now >= target && now <= end) {
      cdDays.textContent = "૦૦";
      cdHours.textContent = "૦૦";
      cdMins.textContent = "૦૦";
      cdSecs.textContent = "૦૦";
      return;
    }

    if (diff <= 0) {
      cdDays.textContent = "૦૦";
      cdHours.textContent = "૦૦";
      cdMins.textContent = "૦૦";
      cdSecs.textContent = "૦૦";
      return;
    }

    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;

    cdDays.textContent = toGujaratiDigits(days);
    cdHours.textContent = toGujaratiDigits(hours);
    cdMins.textContent = toGujaratiDigits(mins);
    cdSecs.textContent = toGujaratiDigits(secs);
  }

  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  // Calendar .ics generator
  const saveCalBtn = document.getElementById("save-calendar-btn");
  saveCalBtn.addEventListener("click", () => {
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Navprasthan Kankotri//GU",
      "BEGIN:VEVENT",
      "UID:navprasthan-20261214@bhavnagar",
      "DTSTAMP:20261207T140000Z",
      "DTSTART:20261214T043000Z",
      "DTEND:20261214T083000Z",
      "SUMMARY:જય સ્વામિનારાયણ • ઓફિસ નવપ્રસ્થાન",
      "LOCATION:Office No. 311, Victoria Akshar (Opp. Aksharwadi), Waghawadi Road, Bhavnagar",
      "DESCRIPTION:ભગવાન શ્રી સ્વામિનારાયણની કૃપાથી અમારી નવી ઓફિસના નવપ્રસ્થાન પ્રસંગે પધારવા ભાવભર્યું આમંત્રણ.",
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "navprasthan-invitation-14-dec.ics";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast("કેલેન્ડર ફાઇલ ડાઉનલોડ થઈ ગઈ");
  });

  // Copy Address
  const copyAddrBtn = document.getElementById("copy-address-btn");
  copyAddrBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(FULL_ADDRESS);
      showToast("ઓફિસનું સરનામું કોપી થઈ ગયું");
    } catch (_) {
      showToast("સરનામું: ઓફિસ નં. ૩૧૧, વિક્ટોરિયા અક્ષર, ભાવનગર");
    }
  });

  // Share Invitation
  const shareBtn = document.getElementById("share-invite-btn");
  shareBtn.addEventListener("click", async () => {
    const shareUrl = window.location.href;
    const shareText =
      "🙏 જય સ્વામિનારાયણ 🙏\nઅમારા નવા કાર્યસ્થળ (ઓફિસ) ના નવપ્રસ્થાન પ્રસંગે આપશ્રીને પધારવા ભાવભર્યું આમંત્રણ છે.\n📅 ૧૪ ડિસેમ્બર, ૨૦૨૬ • સવારે ૧૦:૦૦ થી ૨:૦૦\n📍 ઓફિસ નં. ૩૧૧, વિક્ટોરિયા અક્ષર, વાઘાવાડી રોડ, ભાવનગર.";

    if (navigator.share) {
      try {
        await navigator.share({
          title: "શુભ નવપ્રસ્થાન આમંત્રણ",
          text: shareText,
          url: shareUrl
        });
        return;
      } catch (_) {
        // Fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(`${shareText}\n\n${shareUrl}`);
      showToast("આમંત્રણ અને લિંક કોપી થઈ ગઈ");
    } catch (_) {
      showToast("લિંક કોપી કરો: " + shareUrl);
    }
  });
})();
