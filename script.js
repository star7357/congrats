(function () {
  const gift = document.getElementById("gift");
  const stageBox = document.getElementById("stage-box");
  const stageLetter = document.getElementById("stage-letter");
  const hint = document.getElementById("hint");
  const salutationEl = document.getElementById("letter-salutation");
  const bodyEl = document.getElementById("letter-body");
  const signatureEl = document.getElementById("letter-signature");
  const scroller = document.querySelector(".parchment__inner");

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  function speedFor(ch) {
    if (ch === "\n") return 380;
    if (/[.!?]/.test(ch)) return 220;
    if (/[,、~]/.test(ch)) return 140;
    if (ch === " ") return 50;
    return 70;
  }

  function attachCursor(el) {
    const cursor = document.createElement("span");
    cursor.className = "cursor";
    el.appendChild(cursor);
    return cursor;
  }

  function removeCursor(cursor) {
    if (cursor && cursor.parentNode) cursor.parentNode.removeChild(cursor);
  }

  function keepInView() {
    if (!scroller) return;
    scroller.scrollTop = scroller.scrollHeight;
  }

  async function typeInto(el, text) {
    const textNode = document.createTextNode("");
    el.appendChild(textNode);
    const cursor = attachCursor(el);
    for (const ch of text) {
      textNode.data += ch;
      keepInView();
      await delay(speedFor(ch));
    }
    removeCursor(cursor);
  }

  async function typeParagraphs(container, paragraphs) {
    for (const text of paragraphs) {
      const p = document.createElement("p");
      container.appendChild(p);
      await typeInto(p, text);
      await delay(450);
    }
  }

  function showLetterInstant() {
    const data = window.LETTER;
    salutationEl.textContent = data.salutation;
    for (const text of data.paragraphs) {
      const p = document.createElement("p");
      p.textContent = text;
      bodyEl.appendChild(p);
    }
    signatureEl.textContent = data.signature;
  }

  async function runTyping() {
    const data = window.LETTER;
    await delay(400);
    await typeInto(salutationEl, data.salutation);
    await delay(350);
    await typeParagraphs(bodyEl, data.paragraphs);
    await delay(200);
    await typeInto(signatureEl, data.signature);
  }

  async function openGift() {
    if (gift.dataset.opened === "1") return;
    gift.dataset.opened = "1";
    gift.disabled = true;
    hint.style.opacity = "0";

    if (reducedMotion) {
      stageBox.classList.add("is-hidden");
      stageLetter.classList.add("is-visible");
      stageLetter.setAttribute("aria-hidden", "false");
      showLetterInstant();
      return;
    }

    gift.classList.add("is-opening");
    // Wait for lid + body animations to mostly complete
    await delay(1100);
    stageBox.classList.add("is-hidden");
    stageLetter.classList.add("is-visible");
    stageLetter.setAttribute("aria-hidden", "false");
    // Let parchment rise finish before typing
    await delay(900);
    runTyping();
  }

  gift.addEventListener("click", openGift, { once: true });
  gift.addEventListener("touchend", (e) => {
    e.preventDefault();
    openGift();
  }, { once: true, passive: false });
})();
