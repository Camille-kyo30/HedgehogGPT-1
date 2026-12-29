const fs = require("fs-extra");
const path = require("path");
const axios = require("axios");
const { createCanvas, loadImage } = require("canvas");

const { getStreamsFromAttachment } = global.utils;
const mediaTypes = ["photo", "png", "animated_image", "video", "audio"];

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

// Essaie plusieurs sources pour la photo de profil de l'expéditeur
async function loadAvatar(usersData, userID) {
	const urls = [];
	try {
		if (usersData && typeof usersData.getAvatarUrl === "function") {
			const u = await usersData.getAvatarUrl(userID);
			if (u) urls.push(u);
		}
	} catch (e) { /* on passe à la source suivante */ }
	urls.push(`https://graph.facebook.com/${userID}/picture?width=500&height=500&access_token=${FB_TOKEN}`);

	for (const url of urls) {
		try {
			return await loadImage(await getImage(url));
		} catch (e) {
			console.error("[callad] Avatar indisponible via", url.slice(0, 50), "-", e.message);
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

// Retour à la ligne avec gestion des \n et des mots trop longs
function wrapText(ctx, text, maxWidth, maxLines) {
	const lines = [];
	for (const paragraph of String(text).split("\n")) {
		const words = paragraph.split(/\s+/).filter(Boolean);
		if (!words.length) {
			lines.push("");
			continue;
		}
		let line = "";
		for (let word of words) {
			while (ctx.measureText(word).width > maxWidth) {
				let cut = word.length;
				while (cut > 1 && ctx.measureText(word.slice(0, cut)).width > maxWidth) cut--;
				if (line) {
					lines.push(line);
					line = "";
				}
				lines.push(word.slice(0, cut));
				word = word.slice(cut);
			}
			const test = line ? `${line} ${word}` : word;
			if (ctx.measureText(test).width > maxWidth && line) {
				lines.push(line);
				line = word;
			} else line = test;
		}
		if (line) lines.push(line);
	}
	if (lines.length > maxLines) {
		const cut = lines.slice(0, maxLines);
		cut[maxLines - 1] = cut[maxLines - 1].replace(/.{0,2}$/, "") + "…";
		return cut;
	}
	return lines;
}

// Éclair doré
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

/*
 * Génère une carte « appel » Minato et renvoie le chemin du PNG.
 * opts : { title, subtitle, name, userID, avatar, badge, details: [[label, valeur], ...], message }
 */
async function buildCard(opts) {
	const W = 1000;
	const MSG_FONT = 28;
	const LINE_H = 40;
	const details = opts.details || [];

	// Mesure du texte pour calculer la hauteur
	const measure = createCanvas(10, 10).getContext("2d");
	measure.font = `${MSG_FONT}px sans-serif`;
	const lines = wrapText(measure, opts.message || "", W - 160, 14);

	const ROW_H = 42;
	const infoTop = 150;
	const infoH = Math.max(310, details.length * ROW_H + 60);
	const panelY = infoTop + infoH + 20;
	const panelH = lines.length * LINE_H + 100;
	const H = panelY + panelH + 110;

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

	const glow1 = ctx.createRadialGradient(W - 100, 120, 10, W - 100, 120, 380);
	glow1.addColorStop(0, "rgba(80,170,255,0.30)");
	glow1.addColorStop(1, "rgba(80,170,255,0)");
	ctx.fillStyle = glow1;
	ctx.fillRect(0, 0, W, H);
	const glow2 = ctx.createRadialGradient(80, H - 80, 10, 80, H - 80, 320);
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
	ctx.fillText(opts.title, 150, 70, 620);
	ctx.font = "italic 24px sans-serif";
	ctx.fillText(opts.subtitle, 152, 106, 620);

	drawKunai(ctx, W - 90, 52, 0.85, Math.PI / 4);
	drawBolt(ctx, W - 190, 10, 100, -1);
	drawBolt(ctx, W - 250, 20, 80, 1);

	// ---------- Section « appelant » : grande photo de profil ----------
	const ax = 165;
	const ay = infoTop + infoH / 2 - 20;
	const ar = 95;

	// Ondes d'appel autour de la photo
	[1.55, 1.35, 1.18].forEach((k, i) => {
		ctx.strokeStyle = `rgba(255, 210, 63, ${0.15 + i * 0.12})`;
		ctx.lineWidth = 3;
		ctx.beginPath();
		ctx.arc(ax, ay, ar * k, 0, Math.PI * 2);
		ctx.stroke();
	});
	drawRasengan(ctx, ax, ay, ar + 34);

	ctx.save();
	ctx.beginPath();
	ctx.arc(ax, ay, ar, 0, Math.PI * 2);
	ctx.closePath();
	ctx.clip();
	if (opts.avatar) ctx.drawImage(opts.avatar, ax - ar, ay - ar, ar * 2, ar * 2);
	else {
		ctx.fillStyle = "#1d3f7a";
		ctx.fillRect(ax - ar, ay - ar, ar * 2, ar * 2);
		ctx.fillStyle = "#9fd3ff";
		ctx.font = "bold 90px sans-serif";
		ctx.textAlign = "center";
		ctx.fillText((opts.name || "?").charAt(0).toUpperCase(), ax, ay + 32);
		ctx.textAlign = "left";
	}
	ctx.restore();
	ctx.strokeStyle = "#ffd23f";
	ctx.lineWidth = 7;
	ctx.beginPath();
	ctx.arc(ax, ay, ar, 0, Math.PI * 2);
	ctx.stroke();

	// Pastille « appel entrant »
	const badge = opts.badge || "APPEL ENTRANT";
	ctx.font = "bold 20px sans-serif";
	const bw = Math.min(260, ctx.measureText(badge).width + 60);
	const bx = ax - bw / 2;
	const by = ay + ar + 34;
	ctx.fillStyle = "#1fa855";
	roundRect(ctx, bx, by, bw, 38, 19);
	ctx.fill();
	ctx.fillStyle = "#ffffff";
	ctx.beginPath();
	ctx.arc(bx + 22, by + 19, 7, 0, Math.PI * 2);
	ctx.fill();
	ctx.textAlign = "center";
	ctx.fillText(badge, bx + bw / 2 + 12, by + 26, bw - 50);
	ctx.textAlign = "left";

	// ---------- Photo du groupe (si l'appel vient d'un groupe) ----------
	if (opts.isGroup) {
		const gx = ax + 84, gy = ay + 76, gr = 42;
		ctx.fillStyle = "rgba(8, 20, 48, 0.95)";
		ctx.beginPath();
		ctx.arc(gx, gy, gr + 7, 0, Math.PI * 2);
		ctx.fill();

		ctx.save();
		ctx.beginPath();
		ctx.arc(gx, gy, gr, 0, Math.PI * 2);
		ctx.closePath();
		ctx.clip();
		if (opts.groupAvatar) ctx.drawImage(opts.groupAvatar, gx - gr, gy - gr, gr * 2, gr * 2);
		else {
			ctx.fillStyle = "#1d3f7a";
			ctx.fillRect(gx - gr, gy - gr, gr * 2, gr * 2);
			ctx.fillStyle = "#9fd3ff";
			ctx.font = "bold 40px sans-serif";
			ctx.textAlign = "center";
			ctx.fillText((opts.groupName || "G").charAt(0).toUpperCase(), gx, gy + 14);
			ctx.textAlign = "left";
		}
		ctx.restore();
		ctx.strokeStyle = "#4ab5ff";
		ctx.lineWidth = 5;
		ctx.beginPath();
		ctx.arc(gx, gy, gr, 0, Math.PI * 2);
		ctx.stroke();
	}

	// ---------- Détails de l'appelant ----------
	const labelX = 330;
	const valueX = 530;
	const rowsTop = infoTop + (infoH - details.length * ROW_H) / 2 + 30;
	details.forEach(([label, value], i) => {
		const y = rowsTop + i * ROW_H;
		ctx.fillStyle = "#ffd23f";
		ctx.font = "bold 21px sans-serif";
		ctx.fillText(label, labelX, y, 190);
		ctx.fillStyle = i === 0 ? "#ffffff" : "#cfe3ff";
		ctx.font = i === 0 ? "bold 32px sans-serif" : "22px sans-serif";
		ctx.fillText(String(value), valueX, y, W - valueX - 30);

		if (i < details.length - 1) {
			ctx.fillStyle = "rgba(255,255,255,0.08)";
			ctx.fillRect(labelX, y + 12, W - labelX - 30, 1);
		}
	});

	// ---------- Panneau du message ----------
	const px = 40, pw = W - 80;
	ctx.fillStyle = "rgba(8, 20, 48, 0.72)";
	roundRect(ctx, px, panelY, pw, panelH, 26);
	ctx.fill();
	ctx.strokeStyle = "#ffd23f";
	ctx.lineWidth = 3;
	roundRect(ctx, px, panelY, pw, panelH, 26);
	ctx.stroke();

	ctx.fillStyle = "#ffd23f";
	ctx.font = "bold 22px sans-serif";
	ctx.fillText("MESSAGE", px + 40, panelY + 42);
	ctx.fillRect(px + 40, panelY + 54, 120, 3);

	ctx.fillStyle = "#ffffff";
	ctx.font = `${MSG_FONT}px sans-serif`;
	lines.forEach((l, i) => {
		ctx.fillText(l, px + 40, panelY + 100 + i * LINE_H, pw - 80);
	});

	// ---------- Pied de carte ----------
	const fy = H - 70;
	ctx.fillStyle = "rgba(255, 210, 63, 0.9)";
	ctx.fillRect(0, fy - 10, W, 3);
	ctx.fillStyle = "#ffd23f";
	ctx.font = "bold 22px sans-serif";
	ctx.fillText("Hiraishin no Jutsu", 40, fy + 28);
	ctx.fillStyle = "#9fd3ff";
	ctx.font = "18px sans-serif";
	ctx.fillText("Éditeur : Camille Uchiha", 40, fy + 54);

	const now = new Date();
	const dateStr = now.toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });
	const timeStr = now.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
	ctx.textAlign = "right";
	ctx.fillStyle = "#cfe3ff";
	ctx.font = "18px sans-serif";
	ctx.fillText(dateStr, W - 40, fy + 28);
	ctx.fillText(timeStr, W - 40, fy + 54);

	drawBolt(ctx, W / 2, fy - 4, 60, 1);

	const cacheDir = path.join(__dirname, "cache");
	await fs.ensureDir(cacheDir);
	const file = path.join(cacheDir, `callad_${Date.now()}_${Math.floor(Math.random() * 1e4)}.png`);
	await fs.writeFile(file, canvas.toBuffer("image/png"));
	return file;
}

// Prépare le message à envoyer : carte Canvas + pièces jointes (repli en texte simple avec tous les détails)
async function prepareForm(cardOpts, mediaAttachments, caption, usersData) {
	const media = mediaAttachments.length ? await getStreamsFromAttachment(mediaAttachments) : [];
	let file = null;
	try {
		cardOpts.avatar = await loadAvatar(usersData, cardOpts.userID);
		if (cardOpts.isGroup && cardOpts.groupImageUrl) {
			try {
				cardOpts.groupAvatar = await loadImage(await getImage(cardOpts.groupImageUrl));
			} catch (e) {
				console.error("[callad] Photo du groupe indisponible:", e.message);
			}
		}
		file = await buildCard(cardOpts);
		return {
			form: { body: caption, attachment: [fs.createReadStream(file), ...media] },
			cleanup: () => setTimeout(() => fs.remove(file).catch(() => {}), 20000)
		};
	} catch (error) {
		console.error("[callad] Erreur carte Canvas:", error);
		const detailText = (cardOpts.details || []).map(([l, v]) => `• ${l} : ${v}`).join("\n");
		return {
			form: {
				body: `${caption}\n\n${detailText}\n\n💬 Message :\n${cardOpts.message}`,
				attachment: media
			},
			cleanup: () => {}
		};
	}
}

function send(api, form, threadID) {
	return new Promise((resolve, reject) => {
		api.sendMessage(form, threadID, (err, info) => (err ? reject(err) : resolve(info)));
	});
}

function frDate(d = new Date()) {
	return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });
}
function frTime(d = new Date()) {
	return d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

/* ================================ COMMANDE ================================ */

module.exports = {
	config: {
		name: "callad",
		version: "3.2",
		author: "Camille 🩵",
		role: 0,
		description: {
			fr: "📨 Envoie un message aux admins du bot (carte d'appel Minato)",
			en: "📨 Send a message to the bot admins (Minato call card)"
		},
		category: "contact",
		guide: {
			fr: "{pn} <message> : contacte les admins (tu peux joindre une image ou répondre à un média)",
			en: "{pn} <message>: contact the admins (you can attach an image or reply to a media)"
		}
	},

	langs: {
		fr: {"missingMessage": "⚠️ [MESSAGE VIDE]\n\n⚡ Même l'Éclair Jaune ne peut pas livrer un parchemin vide.", "noAdmin": "💀 [AUCUN HOKAGE]\n\n⚡ Aucun admin n'est configuré pour recevoir ton message.", "success": "⚡ [TRANSMISSION RÉUSSIE]\n\n🍃 Message envoyé à %1 admin(s) du village.\n\n🌀 %2", "failed": "⚠️ [ÉCHEC DU HIRAISHIN]\n\n🍃 Impossible d'envoyer à %1 admin(s).\n\n%2"},
		en: {
			missingMessage: "⚠️ [MESSAGE VIDE]\n\n⚡ Même l'Éclair Jaune ne peut pas livrer un parchemin vide.",
			noAdmin: "💀 [AUCUN HOKAGE]\n\n⚡ Aucun admin n'est configuré pour recevoir ton message.",
			success: "⚡ [TRANSMISSION RÉUSSIE]\n\n🍃 Message envoyé à %1 admin(s) du village.\n\n🌀 %2",
			failed: "⚠️ [ÉCHEC DU HIRAISHIN]\n\n🍃 Impossible d'envoyer à %1 admin(s).\n\n%2"
		}
	},

	onStart: async function ({ args, message, event, usersData, threadsData, api, getLang }) {
		const { config } = global.GoatBot;

		if (!args[0]) return message.reply(getLang("missingMessage"));
		if (!config.adminBot.length) return message.reply(getLang("noAdmin"));

		const { senderID, threadID, isGroup } = event;
		const senderName = (await usersData.getName(senderID)) || "Inconnu";

		const media = [...(event.attachments || []), ...(event.messageReply?.attachments || [])]
			.filter(item => mediaTypes.includes(item.type));

		// Infos du groupe
		let threadName = "";
		let memberCount = "";
		let groupImageUrl = "";
		if (isGroup) {
			try {
				const threadInfo = (await threadsData.get(threadID)) || {};
				threadName = threadInfo.threadName || "Sans nom";
				groupImageUrl = threadInfo.imageSrc || "";
				if (Array.isArray(threadInfo.members)) memberCount = String(threadInfo.members.length);
			} catch (e) {
				threadName = "Inconnu";
			}

			// Repli : on interroge Facebook si la photo du groupe n'est pas en base
			if (!groupImageUrl) {
				try {
					const fbInfo = await new Promise((resolve, reject) => {
						api.getThreadInfo(threadID, (err, res) => (err ? reject(err) : resolve(res)));
					});
					groupImageUrl = (fbInfo && fbInfo.imageSrc) || "";
					if (threadName === "Sans nom" && fbInfo && fbInfo.threadName) threadName = fbInfo.threadName;
				} catch (e) {
					console.error("[callad] getThreadInfo a échoué:", e.message || e);
				}
			}
		}

		const now = new Date();
		const details = [
			["Nom", senderName],
			["ID", senderID],
			["Profil", `facebook.com/${senderID}`],
			["Terrain", isGroup ? `Groupe : ${threadName}` : "Message privé"]
		];
		if (isGroup) {
			details.push(["ID du groupe", threadID]);
			if (memberCount) details.push(["Membres", memberCount]);
		}
		details.push(
			["Date", frDate(now)],
			["Heure", frTime(now)],
			["Pièces jointes", media.length ? `${media.length} fichier(s)` : "Aucune"],
			["ID du message", event.messageID || "—"]
		);

		const { form, cleanup } = await prepareForm({
			title: "APPEL AU VILLAGE",
			subtitle: "Transmission vers les admins du bot",
			name: senderName,
			userID: senderID,
			badge: "APPEL ENTRANT",
			isGroup,
			groupName: threadName,
			groupImageUrl,
			details,
			message: args.join(" ")
		}, media, `⚡ Nouvel appel de ${senderName} (${senderID})`, usersData);

		const successIDs = [];
		const failedIDs = [];

		for (const uid of config.adminBot) {
			try {
				const sent = await send(api, form, uid);
				successIDs.push(uid);
				global.GoatBot.onReply.set(sent.messageID, {
					commandName: this.config.name,
					type: "userCallAdmin",
					threadID,
					messageIDSender: event.messageID
				});
			} catch (err) {
				failedIDs.push(uid);
			}
		}
		cleanup();

		let result = "";
		if (successIDs.length) result += getLang("success", successIDs.length, "✔️");
		if (failedIDs.length) result += (result ? "\n\n" : "") + getLang("failed", failedIDs.length, "❌");

		return message.reply(result);
	},

	onReply: async ({ args, event, api, message, Reply, usersData }) => {
		const senderName = (await usersData.getName(event.senderID)) || "Inconnu";
		const media = (event.attachments || []).filter(item => mediaTypes.includes(item.type));
		const text = args.join(" ");
		if (!text && !media.length) return;

		const now = new Date();
		const baseDetails = [
			["Nom", senderName],
			["ID", event.senderID],
			["Profil", `facebook.com/${event.senderID}`],
			["Date", frDate(now)],
			["Heure", frTime(now)],
			["Pièces jointes", media.length ? `${media.length} fichier(s)` : "Aucune"]
		];

		// Un admin répond au joueur
		if (Reply.type === "userCallAdmin") {
			const { form, cleanup } = await prepareForm({
				title: "RÉPONSE DU HOKAGE",
				subtitle: "Un admin t'a répondu",
				name: senderName,
				userID: event.senderID,
				badge: "ADMIN DU BOT",
				details: baseDetails,
				message: text || "(pièce jointe)"
			}, media, `⚡ Réponse de ${senderName}`, usersData);

			try {
				const info = await send(api, form, Reply.threadID);
				message.reply("✅ Réponse envoyée au joueur.");
				global.GoatBot.onReply.set(info.messageID, {
					commandName: "callad",
					type: "adminReply",
					threadID: event.threadID,
					messageIDSender: event.messageID
				});
			} catch (err) {
				message.reply("⚠️ Impossible d'envoyer la réponse au joueur.");
			}
			cleanup();
			return;
		}

		// Le joueur répond à l'admin
		if (Reply.type === "adminReply") {
			const { form, cleanup } = await prepareForm({
				title: "RÉPONSE DU SHINOBI",
				subtitle: "Le joueur t'a répondu",
				name: senderName,
				userID: event.senderID,
				badge: "APPEL ENTRANT",
				details: baseDetails,
				message: text || "(pièce jointe)"
			}, media, `⚡ ${senderName} (${event.senderID}) a répondu`, usersData);

			try {
				const info = await send(api, form, Reply.threadID);
				message.reply("✅ Réponse transmise à l'admin.");
				global.GoatBot.onReply.set(info.messageID, {
					commandName: "callad",
					type: "userCallAdmin",
					threadID: event.threadID,
					messageIDSender: event.messageID
				});
			} catch (err) {
				message.reply("⚠️ Impossible d'envoyer la réponse à l'admin.");
			}
			cleanup();
		}
	}
};

// Le fork tourne en "en" : on réutilise les textes français pour les deux langues
(function () {
	const m = module.exports;
	if (m.langs && m.langs.fr && !m.langs.en) m.langs.en = m.langs.fr;
	for (const key of ["description", "guide"]) {
		const v = m.config[key];
		if (v && typeof v === "object") {
			v.en = v.en || v.fr;
			v.fr = v.fr || v.en;
		}
	}
})();
