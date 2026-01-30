const inputEl = document.getElementById("input");
const outputEl = document.getElementById("output");
const langEl = document.getElementById("lang");

const swapBtn = document.getElementById("swap");
const clearAllBtn = document.getElementById("clearAll");

const copyInputBtn = document.getElementById("copyInput");
const copyOutputBtn = document.getElementById("copyOutput");

const toast = document.getElementById("toast");
const autoStatusEl = document.getElementById("autoStatus");
const outStatusEl = document.getElementById("outStatus");

// 🔴 العلامة الجديدة: نقطة واحدة في أول النص
const MARK = ".";

// Alphabets
const alphabets = {
  ar: "ابتثجحخدذرزسشصضطظعغفقكلمنهويأإآؤئءةى",
  en: "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ",
  de: "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZäöüÄÖÜß",
  num: "0123456789٠١٢٣٤٥٦٧٨٩",
  sym: ".,!?;:@#$%^&*()-_=+[]{}<>/\\|\"'`~€£…"
};

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.remove("show"), 900);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    showToast("Copied");
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
    showToast("Copied");
  }
}

function detectLang(ch) {
  if (alphabets.ar.includes(ch)) return "ar";
  if (alphabets.de.includes(ch)) return "de";
  if (alphabets.en.includes(ch)) return "en";
  if (alphabets.num.includes(ch)) return "num";
  if (alphabets.sym.includes(ch)) return "sym";
  return null;
}

function getAlphabetForChar(ch) {
  const sel = langEl.value;
  if (sel === "auto") return alphabets[detectLang(ch)] || null;

  if (sel in alphabets && alphabets[sel].includes(ch)) return alphabets[sel];
  if (alphabets.sym.includes(ch)) return alphabets.sym;

  const auto = detectLang(ch);
  return auto ? alphabets[auto] : null;
}

function shiftForPosition(pos, L) {
  return (pos + 3) % L;
}

// 🔐 تشفير (يضيف نقطة في الأول)
function encrypt(plain) {
  let out = MARK;
  for (let i = 0; i < plain.length; i++) {
    const ch = plain[i];

    if (ch === " ") {
      out += " ";
      continue;
    }

    const alphabet = getAlphabetForChar(ch);
    if (!alphabet) { out += ch; continue; }

    const idx = alphabet.indexOf(ch);
    if (idx === -1) { out += ch; continue; }

    const sh = shiftForPosition(i, alphabet.length);
    out += alphabet[(idx + sh) % alphabet.length];
  }
  return out;
}

// 🔓 فك التشفير (يشيل أول نقطة فقط)
function decrypt(cipher) {
  const body = cipher.startsWith(MARK) ? cipher.slice(1) : cipher;

  let out = "";
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];

    if (ch === " ") {
      out += " ";
      continue;
    }

    const alphabet = getAlphabetForChar(ch);
    if (!alphabet) { out += ch; continue; }

    const idx = alphabet.indexOf(ch);
    if (idx === -1) { out += ch; continue; }

    const sh = shiftForPosition(i, alphabet.length);
    const orig = (idx - sh + alphabet.length) % alphabet.length;
    out += alphabet[orig];
  }
  return out;
}

// 🧠 تحديد تلقائي
function autoTransform(text) {
  if (!text) return { mode: "none", result: "" };

  if (text.startsWith(MARK)) {
    return { mode: "decrypt", result: decrypt(text) };
  }

  return { mode: "encrypt", result: encrypt(text) };
}

let debounceTimer = null;
function updateLive() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    const txt = inputEl.value || "";

    const { mode, result } = autoTransform(txt);
    outputEl.value = result;

    if (mode === "encrypt") {
      autoStatusEl.textContent = "Auto → Encrypt";
      outStatusEl.textContent = "Encrypted (.)";
    } else if (mode === "decrypt") {
      autoStatusEl.textContent = "Auto → Decrypt";
      outStatusEl.textContent = "Decrypted";
    } else {
      autoStatusEl.textContent = "Auto";
      outStatusEl.textContent = "—";
    }
  }, 70);
}

// Events
inputEl.addEventListener("input", updateLive);
langEl.addEventListener("change", updateLive);

swapBtn.addEventListener("click", () => {
  const a = inputEl.value;
  inputEl.value = outputEl.value;
  outputEl.value = a;
  updateLive();
});

clearAllBtn.addEventListener("click", () => {
  inputEl.value = "";
  outputEl.value = "";
  inputEl.focus();
  updateLive();
});

copyInputBtn.addEventListener("click", () => copyText(inputEl.value));
copyOutputBtn.addEventListener("click", () => copyText(outputEl.value));

updateLive();
