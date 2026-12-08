const fs = require("fs-extra");
const path = require("path");
const axios = require("axios");
const { createCanvas, loadImage } = require("canvas");

// Token public utilisé par GoatBot pour récupérer les avatars Facebook
const FB_TOKEN = "6628568379%7Cc1e620fa708a1d5696fb991c1bde5662";

// Photos de Minato utilisées comme fond de carte (une au hasard)
const PHOTOS = [
  "https://i.ibb.co/60dWkPDS/38d69b144426.jpg",
  "https://i.ibb.co/6RYyqZzf/ceeb07a68b2a.jpg",
  "https://i.ibb.co/GvkJwMFd/db4dccc26af4.jpg"
];

/* ====================== OUTILS CANVAS (THÈME MINATO) ====================== */

async function getImage(url) {
  const res = await axios.get(url, { responseType: "arraybuffer", timeout: 15000 });
  return Buffer.from(res.data);
}

// Essaie plusieurs sources pour la photo de profil
async function loadAvatar(usersData, userID) {
  const urls = [];
  try {
    if (usersData && typeof usersData.getAvatarUrl === "function") {
      const u = await usersData.getAvatarUrl(userID);
      if (u) urls.push(u);
    }
  } catch (e) { /* source suivante */ }
  urls.push(`https://graph.facebook.com/${userID}/picture?width=500&height=500&access_token=${FB_TOKEN}`);

  for (const url of urls) {
    try {
      return await loadImage(await getImage(url));
    } catch (e) {
      console.error("[prefix] Avatar indisponible :", e.message);
    }
  }
  return null;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawBolt(ctx, x, y, len, dir = 1) {
  ctx.save();
  ctx.strokeStyle = "#ffe066";
  ctx.shadowColor = "#ffd23f";
  ctx.shadowBlur = 14;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y);
  let cx = x, cy = y;
  const steps = 6;
  for (let i = 0; i < steps; i++) {
    cx += dir * (len / steps) * (i % 2 ? 0.2 : 1);
    cy += (len / steps) * (i % 2 ? 1.1 : 0.6);
    ctx.lineTo(cx, cy);
  }
  ctx.stroke();
  ctx.restore();
}

// Kunai à trois pointes (Hiraishin)
function drawKunai(ctx, x, y, scale, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.fillStyle = "#0b1d3a";
  ctx.strokeStyle = "#ffd23f";
  ctx.lineWidth = 3;

  ctx.beginPath();
  ctx.moveTo(0, -70);
  ctx.lineTo(10, -20);
  ctx.lineTo(0, 10);
  ctx.lineTo(-10, -20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  [-1, 1].forEach(s => {
    ctx.beginPath();
    ctx.moveTo(s * 10, -20);
    ctx.lineTo(s * 34, -38);
    ctx.lineTo(s * 16, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  ctx.fillRect(-4, 10, 8, 44);
  ctx.strokeRect(-4, 10, 8, 44);
  ctx.beginPath();
  ctx.arc(0, 64, 11, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

// Rasengan (sphère d'énergie bleue)
function drawRasengan(ctx, x, y, r) {
  const g = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
  g.addColorStop(0, "rgba(255,255,255,0.95)");
  g.addColorStop(0.45, "rgba(120,200,255,0.8)");
  g.addColorStop(1, "rgba(30,110,255,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "rgba(255,255,255,0.8)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let t = 0; t < Math.PI * 6; t += 0.1) {
    const rr = (t / (Math.PI * 6)) * r * 0.85;
    const px = x + Math.cos(t) * rr;
    const py = y + Math.sin(t) * rr;
    t === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
  }
  ctx.stroke();
}

// Symbole de Konoha stylisé (spirale + feuille)
function drawLeafSymbol(ctx, x, y, r, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let t = 0; t < Math.PI * 4.2; t += 0.08) {
    const rr = (t / (Math.PI * 4.2)) * r;
    const px = x + Math.cos(t) * rr;
    const py = y + Math.sin(t) * rr;
    t === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + r * 0.9, y - r * 0.2);
  ctx.lineTo(x + r * 1.5, y - r * 0.9);
  ctx.lineTo(x + r * 0.7, y - r * 0.8);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

// Carte du préfixe : renvoie le chemin du PNG
async function buildPrefixCard({ usersData, userID, userName, title, subtitle, globalPrefix, threadPrefix }) {
  const W = 1000, H = 540;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext("2d");

  // ---------- Fond : photo de Minato assombrie (repli en dégradé) ----------
  try {
    const bg = await loadImage(await getImage(PHOTOS[Math.floor(Math.random() * PHOTOS.length)]));
    const scale = Math.max(W / bg.width, H / bg.height);
    const dw = bg.width * scale, dh = bg.height * scale;
    ctx.drawImage(bg, (W - dw) / 2, (H - dh) / 2, dw, dh);
  } catch (e) {
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, "#0b1d3a");
    grad.addColorStop(1, "#1d3f7a");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.fillStyle = "rgba(6, 14, 35, 0.78)";
  ctx.fillRect(0, 0, W, H);

  const glow1 = ctx.createRadialGradient(W - 100, 140, 10, W - 100, 140, 380);
  glow1.addColorStop(0, "rgba(80,170,255,0.30)");
  glow1.addColorStop(1, "rgba(80,170,255,0)");
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, W, H);
  const glow2 = ctx.createRadialGradient(80, H - 60, 10, 80, H - 60, 320);
  glow2.addColorStop(0, "rgba(255,210,63,0.22)");
  glow2.addColorStop(1, "rgba(255,210,63,0)");
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, W, H);

  // ---------- Bandeau d'en-tête doré ----------
  const head = ctx.createLinearGradient(0, 0, W, 0);
  head.addColorStop(0, "#ffe066");
  head.addColorStop(0.6, "#ffc21a");
  head.addColorStop(1, "#ff9f1a");
  ctx.fillStyle = head;
  ctx.fillRect(0, 0, W, 130);
  ctx.fillStyle = "#0b1d3a";
  ctx.fillRect(0, 130, W, 6);

  drawLeafSymbol(ctx, 85, 65, 38, "#0b1d3a");
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#0b1d3a";
  ctx.font = "bold 52px sans-serif";
  ctx.fillText(title.toUpperCase(), 150, 70, 620);
  ctx.font = "italic 24px sans-serif";
  ctx.fillText(subtitle, 152, 106, 620);

  drawKunai(ctx, W - 90, 52, 0.85, Math.PI / 4);
  drawBolt(ctx, W - 190, 10, 100, -1);
  drawBolt(ctx, W - 250, 20, 80, 1);

  // ---------- Photo + nom de l'utilisateur ----------
  const ax = 170, ay = 285, ar = 90;
  [1.55, 1.35, 1.18].forEach((k, i) => {
    ctx.strokeStyle = `rgba(255, 210, 63, ${0.15 + i * 0.12})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ax, ay, ar * k, 0, Math.PI * 2);
    ctx.stroke();
  });
  drawRasengan(ctx, ax, ay, ar + 34);

  const avatar = await loadAvatar(usersData, userID);
  ctx.save();
  ctx.beginPath();
  ctx.arc(ax, ay, ar, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  if (avatar) ctx.drawImage(avatar, ax - ar, ay - ar, ar * 2, ar * 2);
  else {
    ctx.fillStyle = "#1d3f7a";
    ctx.fillRect(ax - ar, ay - ar, ar * 2, ar * 2);
    ctx.fillStyle = "#9fd3ff";
    ctx.font = "bold 84px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText((userName || "?").charAt(0).toUpperCase(), ax, ay + 30);
    ctx.textAlign = "left";
  }
  ctx.restore();
  ctx.strokeStyle = "#ffd23f";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(ax, ay, ar, 0, Math.PI * 2);
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 30px sans-serif";
  ctx.fillText(userName, ax, ay + ar + 60, 300);
  ctx.textAlign = "left";

  // ---------- Panneau des préfixes ----------
  const px = 360, py = 175, pw = 600, ph = 290;
  ctx.fillStyle = "rgba(8, 20, 48, 0.72)";
  roundRect(ctx, px, py, pw, ph, 26);
  ctx.fill();
  ctx.strokeStyle = "#ffd23f";
  ctx.lineWidth = 3;
  roundRect(ctx, px, py, pw, ph, 26);
  ctx.stroke();

  const boxes = [
    { x: px + 30, label: "PRÉFIXE GLOBAL", value: globalPrefix, color: "#ff8a5c" },
    { x: px + 315, label: "PRÉFIXE DU GROUPE", value: threadPrefix, color: "#6bd6ff" }
  ];
  boxes.forEach(b => {
    ctx.fillStyle = "rgba(255, 210, 63, 0.10)";
    roundRect(ctx, b.x, py + 28, 255, 135, 18);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 210, 63, 0.7)";
    ctx.lineWidth = 2;
    roundRect(ctx, b.x, py + 28, 255, 135, 18);
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = "#ffd23f";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText(b.label, b.x + 127, py + 62, 235);
    ctx.fillStyle = b.color;
    ctx.font = "bold 62px sans-serif";
    ctx.fillText(String(b.value), b.x + 127, py + 135, 225);
  });

  ctx.textAlign = "left";
  ctx.fillStyle = "#cfe3ff";
  ctx.font = "22px sans-serif";
  ctx.fillText(`Tape ${threadPrefix}help pour voir toutes les commandes.`, px + 30, py + 205, pw - 60);
  ctx.fillStyle = "#ffd23f";
  ctx.font = "italic 21px sans-serif";
  ctx.fillText("Je suis Minato, l'Éclair Jaune de Konoha.", px + 30, py + 245, pw - 60);

  // ---------- Pied de carte ----------
  const fy = H - 62;
  ctx.fillStyle = "rgba(255, 210, 63, 0.9)";
  ctx.fillRect(0, fy - 10, W, 3);
  ctx.fillStyle = "#ffd23f";
  ctx.font = "bold 22px sans-serif";
  ctx.fillText("Hiraishin no Jutsu", 40, fy + 26);
  ctx.fillStyle = "#9fd3ff";
  ctx.font = "18px sans-serif";
  ctx.fillText("Éditeur : Camille Uchiha", 40, fy + 50);

  const now = new Date();
  const dateStr = now.toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });
  const timeStr = now.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  ctx.textAlign = "right";
  ctx.fillStyle = "#cfe3ff";
  ctx.font = "18px sans-serif";
  ctx.fillText(dateStr, W - 40, fy + 26);
  ctx.fillText(timeStr, W - 40, fy + 50);
  drawBolt(ctx, W / 2, fy - 4, 50, 1);

  const cacheDir = path.join(__dirname, "cache");
  await fs.ensureDir(cacheDir);
  const file = path.join(cacheDir, `prefix_${userID}_${Date.now()}.png`);
  await fs.writeFile(file, canvas.toBuffer("image/png"));
  return file;
}

// Envoie la carte Minato avec un court texte ; retombe sur le texte seul en cas d'erreur
async function replyCard(message, usersData, userID, userName, opts, body) {
  const mentions = [{ id: userID, tag: userName }];
  let file = null;
  try {
    file = await buildPrefixCard({ usersData, userID, userName, ...opts });
    return await message.reply({ body, mentions, attachment: fs.createReadStream(file) });
  } catch (error) {
    console.error("[prefix] Erreur carte Canvas :", error);
    return message.reply({ body, mentions });
  } finally {
    if (file) setTimeout(() => fs.remove(file).catch(() => {}), 15000);
  }
}

/* ============================== COMMANDE ============================== */

module.exports = {
  config: {
    name: "prefix",
    version: "2.0",
    author: "void Zaraki",
    editor: "Camille Uchiha",
    countDown: 5,
    role: 0,
    description: {
      fr: "Change le préfixe du bot dans ce chat ou globalement (admin uniquement)",
      en: "Change the bot prefix in this chat or globally (admin only)"
    },
    category: "system",
    guide: {
      fr: "{pn} <nouveauPréfixe> : préfixe de ce chat\n{pn} <nouveauPréfixe> -g : préfixe global (admin)\n{pn} reset : remet le préfixe par défaut\nÉcris simplement : prefix",
      en: "{pn} <newPrefix>: this chat's prefix\n{pn} <newPrefix> -g: global prefix (admin)\n{pn} reset: restore default prefix\nJust type: prefix"
    }
  },

  langs: {
    fr: {
      reset: "⚡ Réinitialisation… le préfixe revient à son origine : %1",
      onlyAdmin: "⛔ Tu n'es pas digne de modifier le flux global.",
      confirmGlobal: "⚡ Réagis… et décide du sort de tous les chats.",
      confirmThisThread: "⚡ Réagis… et façonne le destin de ce groupe.",
      successGlobal: "⚡ Le préfixe global a été réécrit : %1",
      successThisThread: "🍃 Ce chat obéit désormais à une nouvelle règle : %1"
    },
    en: {
      reset: "⚡ Reset… the prefix returns to its origin: %1",
      onlyAdmin: "⛔ You are not worthy to alter the global flow.",
      confirmGlobal: "⚡ React… and decide the fate of all chats.",
      confirmThisThread: "⚡ React… and shape the destiny of this group.",
      successGlobal: "⚡ The global prefix has been rewritten: %1",
      successThisThread: "🍃 This chat now obeys a new rule: %1"
    }
  },

  onStart: async function ({ message, role, args, commandName, event, threadsData, usersData, getLang }) {
    if (!args[0]) return message.SyntaxError();

    const globalPrefix = global.GoatBot.config.prefix;

    if (args[0] === "reset") {
      await threadsData.set(event.threadID, null, "data.prefix");
      const userName = (await usersData.getName(event.senderID)) || "toi";
      return replyCard(message, usersData, event.senderID, userName,
        { title: "Préfixe réinitialisé", subtitle: "Retour à l'origine", globalPrefix, threadPrefix: globalPrefix },
        getLang("reset", globalPrefix));
    }

    const newPrefix = args[0];
    const formSet = {
      commandName,
      author: event.senderID,
      newPrefix,
      setGlobal: args[1] === "-g"
    };

    if (formSet.setGlobal && role < 2) {
      return message.reply(getLang("onlyAdmin"));
    }

    const confirmMessage = formSet.setGlobal
      ? getLang("confirmGlobal")
      : getLang("confirmThisThread");

    return message.reply(confirmMessage, (err, info) => {
      if (err) return;
      formSet.messageID = info.messageID;
      global.GoatBot.onReaction.set(info.messageID, formSet);
    });
  },

  onReaction: async function ({ message, threadsData, usersData, event, Reaction, getLang }) {
    const { author, newPrefix, setGlobal } = Reaction;
    if (event.userID !== author) return;

    const userName = (await usersData.getName(event.userID)) || "toi";
    const globalPrefix = global.GoatBot.config.prefix;

    if (setGlobal) {
      global.GoatBot.config.prefix = newPrefix;
      fs.writeFileSync(global.client.dirConfig, JSON.stringify(global.GoatBot.config, null, 2));
      const threadPrefix = (await threadsData.get(event.threadID, "data.prefix")) || newPrefix;
      return replyCard(message, usersData, event.userID, userName,
        { title: "Préfixe global modifié", subtitle: "Le flux a été réécrit", globalPrefix: newPrefix, threadPrefix },
        getLang("successGlobal", newPrefix));
    }

    await threadsData.set(event.threadID, newPrefix, "data.prefix");
    return replyCard(message, usersData, event.userID, userName,
      { title: "Préfixe du groupe modifié", subtitle: "Une nouvelle règle est née", globalPrefix, threadPrefix: newPrefix },
      getLang("successThisThread", newPrefix));
  },

  onChat: async function ({ event, message, threadsData, usersData }) {
    if (!event.body || event.body.toLowerCase().trim() !== "prefix") return;

    const globalPrefix = global.GoatBot.config.prefix;
    const threadPrefix = (await threadsData.get(event.threadID, "data.prefix")) || globalPrefix;
    const userName = (await usersData.getName(event.senderID)) || "toi";

    return replyCard(message, usersData, event.senderID, userName,
      { title: "Mon préfixe", subtitle: "Technique de l'Éclair Jaune", globalPrefix, threadPrefix },
      `🟡 𝗬𝗼, ${userName}… tu cherches mon préfixe ?\n` +
      `━━━━━━━━━━━━━━━\n` +
      `⚡ 𝗣𝗥𝗘́𝗙𝗜𝗫 𝗚𝗟𝗢𝗕𝗔𝗟 : ${globalPrefix}\n` +
      `🍃 𝗣𝗥𝗘́𝗙𝗜𝗫 𝗚𝗥𝗢𝗨𝗣𝗘 : ${threadPrefix}\n` +
      `━━━━━━━━━━━━━━━\n` +
      `🌀 Je suis 𝗠𝗶𝗻𝗮𝘁𝗼, l'Éclair Jaune de Konoha…\n` +
      `et je protège ce village à tout prix.\n` +
      `...ne te mets pas en travers de ma route. ⚡`);
  }
};
