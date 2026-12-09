const fs = require("fs-extra");
const path = require("path");
const axios = require("axios");
const { createCanvas, loadImage } = require("canvas");

const { getStreamsFromAttachment } = global.utils;
const mediaTypes = ["photo", "png", "animated_image", "video", "audio"];

const COMMAND_NAME = "notification";
const FB_TOKEN = "6628568379%7Cc1e620fa708a1d5696fb991c1bde5662";
const PHOTOS = [
	"https://i.ibb.co/60dWkPDS/38d69b144426.jpg",
	"https://i.ibb.co/6RYyqZzf/ceeb07a68b2a.jpg",
	"https://i.ibb.co/GvkJwMFd/db4dccc26af4.jpg"
];

async function getImage(url) {
	const res = await axios.get(url, { responseType: "arraybuffer", timeout: 15000 });
	return Buffer.from(res.data);
}

async function loadAvatar(usersData, userID) {
	const urls = [];
	try {
		if (usersData && typeof usersData.getAvatarUrl === "function") {
			const u = await usersData.getAvatarUrl(userID);
			if (u) urls.push(u);
		}
	} catch (e) {}
	urls.push(`https://graph.facebook.com/${userID}/picture?width=500&height=500&access_token=${FB_TOKEN}`);
	for (const url of urls) {
		try {
			return await loadImage(await getImage(url));
		} catch (e) {
			console.error("[notification] Avatar indisponible :", e.message);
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

function wrapText(ctx, text, maxWidth, maxLines) {
	const lines = [];
	for (const paragraph of String(text || "").split("\n")) {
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

function drawBolt(ctx, x, y, len, dir = 1) {
	ctx.save();
	ctx.strokeStyle = "#ffe066";
	ctx.shadowColor = "#ffd23f";
	ctx.shadowBlur = 14;
	ctx.lineWidth = 3;
	ctx.beginPath();
	ctx.moveTo(x, y);
	let cx = x, cy = y;
	for (let i = 0; i < 6; i++) {
		cx += dir * (len / 6) * (i % 2 ? 0.2 : 1);
		cy += (len / 6) * (i % 2 ? 1.1 : 0.6);
		ctx.lineTo(cx, cy);
	}
	ctx.stroke();
	ctx.restore();
}

function drawKunai(ctx, x, y, scale, angle) {
	ctx.save();
	ctx.translate(x, y);
	ctx.rotate(angle);
	ctx.scale(scale, scale);
	ctx.fillStyle = "#0b1d3a";
	ctx.strokeStyle = "#ffd23f";
	ctx.lineWidth = 3;
	ctx.beginPath();
	ctx.moveTo(0, -70); ctx.lineTo(10, -20); ctx.lineTo(0, 10); ctx.lineTo(-10, -20); ctx.closePath();
	ctx.fill(); ctx.stroke();
	[-1, 1].forEach(s => {
		ctx.beginPath();
		ctx.moveTo(s * 10, -20); ctx.lineTo(s * 34, -38); ctx.lineTo(s * 16, -2); ctx.closePath();
		ctx.fill(); ctx.stroke();
	});
	ctx.fillRect(-4, 10, 8, 44);
	ctx.strokeRect(-4, 10, 8, 44);
	ctx.beginPath(); ctx.arc(0, 64, 11, 0, Math.PI * 2); ctx.stroke();
	ctx.restore();
}

function drawRasengan(ctx, x, y, r) {
	const g = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
	g.addColorStop(0, "rgba(255,255,255,0.95)");
	g.addColorStop(0.45, "rgba(120,200,255,0.8)");
	g.addColorStop(1, "rgba(30,110,255,0)");
	ctx.fillStyle = g;
	ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
	ctx.strokeStyle = "rgba(255,255,255,0.8)";
	ctx.lineWidth = 2; ctx.beginPath();
	for (let t = 0; t < Math.PI * 6; t += 0.1) {
		const rr = (t / (Math.PI * 6)) * r * 0.85;
		const px = x + Math.cos(t) * rr;
		const py = y + Math.sin(t) * rr;
		t === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
	}
	ctx.stroke();
}

function drawLeafSymbol(ctx, x, y, r, color) {
	ctx.save();
	ctx.strokeStyle = color; ctx.lineWidth = 5; ctx.lineCap = "round";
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
	ctx.closePath(); ctx.fillStyle = color; ctx.fill();
	ctx.restore();
}

async function buildCard(opts) {
	const W = 1000;
	const MSG_FONT = 28;
	const LINE_H = 40;
	const details = opts.details || [];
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

	try {
		const bg = await loadImage(await getImage(PHOTOS[Math.floor(Math.random() * PHOTOS.length)]));
		const scale = Math.max(W / bg.width, H / bg.height);
		const dw = bg.width * scale, dh = bg.height * scale;
		ctx.drawImage(bg, (W - dw) / 2, (H - dh) / 2, dw, dh);
	} catch (e) {
		const grad = ctx.createLinearGradient(0, 0, W, H);
		grad.addColorStop(0, "#0b1d3a"); grad.addColorStop(1, "#1d3f7a");
		ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
	}
	ctx.fillStyle = "rgba(6,14,35,0.78)"; ctx.fillRect(0, 0, W, H);

	const glow1 = ctx.createRadialGradient(W - 100, 120, 10, W - 100, 120, 380);
	glow1.addColorStop(0, "rgba(80,170,255,0.30)"); glow1.addColorStop(1, "rgba(80,170,255,0)");
	ctx.fillStyle = glow1; ctx.fillRect(0, 0, W, H);
	const glow2 = ctx.createRadialGradient(80, H - 80, 10, 80, H - 80, 320);
	glow2.addColorStop(0, "rgba(255,210,63,0.22)"); glow2.addColorStop(1, "rgba(255,210,63,0)");
	ctx.fillStyle = glow2; ctx.fillRect(0, 0, W, H);

	const head = ctx.createLinearGradient(0, 0, W, 0);
	head.addColorStop(0, "#ffe066"); head.addColorStop(0.6, "#ffc21a"); head.addColorStop(1, "#ff9f1a");
	ctx.fillStyle = head; ctx.fillRect(0, 0, W, 130);
	ctx.fillStyle = "#0b1d3a"; ctx.fillRect(0, 130, W, 6);
	drawLeafSymbol(ctx, 85, 65, 38, "#0b1d3a");
	ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
	ctx.fillStyle = "#0b1d3a"; ctx.font = "bold 52px sans-serif"; ctx.fillText(opts.title, 150, 70, 620);
	ctx.font = "italic 24px sans-serif"; ctx.fillText(opts.subtitle, 152, 106, 620);
	drawKunai(ctx, W - 90, 52, 0.85, Math.PI / 4);
	drawBolt(ctx, W - 190, 10, 100, -1); drawBolt(ctx, W - 250, 20, 80, 1);

	const ax = 165, ay = infoTop + infoH / 2 - 20, ar = 95;
	[1.55, 1.35, 1.18].forEach((k, i) => {
		ctx.strokeStyle = `rgba(255,210,63,${0.15 + i * 0.12})`; ctx.lineWidth = 3;
		ctx.beginPath(); ctx.arc(ax, ay, ar * k, 0, Math.PI * 2); ctx.stroke();
	});
	drawRasengan(ctx, ax, ay, ar + 34);
	ctx.save(); ctx.beginPath(); ctx.arc(ax, ay, ar, 0, Math.PI * 2); ctx.closePath(); ctx.clip();
	if (opts.avatar) ctx.drawImage(opts.avatar, ax - ar, ay - ar, ar * 2, ar * 2);
	else {
		ctx.fillStyle = "#1d3f7a"; ctx.fillRect(ax - ar, ay - ar, ar * 2, ar * 2);
		ctx.fillStyle = "#9fd3ff"; ctx.font = "bold 90px sans-serif"; ctx.textAlign = "center";
		ctx.fillText((opts.name || "?").charAt(0).toUpperCase(), ax, ay + 32); ctx.textAlign = "left";
	}
	ctx.restore(); ctx.strokeStyle = "#ffd23f"; ctx.lineWidth = 7;
	ctx.beginPath(); ctx.arc(ax, ay, ar, 0, Math.PI * 2); ctx.stroke();

	const badge = opts.badge || "APPEL ENTRANT";
	ctx.font = "bold 20px sans-serif";
	const bw = Math.min(260, ctx.measureText(badge).width + 60);
	const bx = ax - bw / 2, by = ay + ar + 34;
	ctx.fillStyle = "#1fa855"; roundRect(ctx, bx, by, bw, 38, 19); ctx.fill();
	ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(bx + 22, by + 19, 7, 0, Math.PI * 2); ctx.fill();
	ctx.textAlign = "center"; ctx.fillText(badge, bx + bw / 2 + 12, by + 26, bw - 50); ctx.textAlign = "left";

	if (opts.isGroup) {
		const gx = ax + 84, gy = ay + 76, gr = 42;
		ctx.fillStyle = "rgba(8,20,48,0.95)"; ctx.beginPath(); ctx.arc(gx, gy, gr + 7, 0, Math.PI * 2); ctx.fill();
		ctx.save(); ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.closePath(); ctx.clip();
		if (opts.groupAvatar) ctx.drawImage(opts.groupAvatar, gx - gr, gy - gr, gr * 2, gr * 2);
		else {
			ctx.fillStyle = "#1d3f7a"; ctx.fillRect(gx - gr, gy - gr, gr * 2, gr * 2);
			ctx.fillStyle = "#9fd3ff"; ctx.font = "bold 40px sans-serif"; ctx.textAlign = "center";
			ctx.fillText((opts.groupName || "G").charAt(0).toUpperCase(), gx, gy + 14); ctx.textAlign = "left";
		}
		ctx.restore(); ctx.strokeStyle = "#4ab5ff"; ctx.lineWidth = 5;
		ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.stroke();
	}

	const labelX = 330, valueX = 530;
	const rowsTop = infoTop + (infoH - details.length * ROW_H) / 2 + 30;
	details.forEach(([label, value], i) => {
		const y = rowsTop + i * ROW_H;
		ctx.fillStyle = "#ffd23f"; ctx.font = "bold 21px sans-serif"; ctx.fillText(label, labelX, y, 190);
		ctx.fillStyle = i === 0 ? "#ffffff" : "#cfe3ff";
		ctx.font = i === 0 ? "bold 32px sans-serif" : "22px sans-serif";
		ctx.fillText(String(value), valueX, y, W - valueX - 30);
		if (i < details.length - 1) {
			ctx.fillStyle = "rgba(255,255,255,0.08)"; ctx.fillRect(labelX, y + 12, W - labelX - 30, 1);
		}
	});

	const px = 40, pw = W - 80;
	ctx.fillStyle = "rgba(8,20,48,0.72)"; roundRect(ctx, px, panelY, pw, panelH, 26); ctx.fill();
	ctx.strokeStyle = "#ffd23f"; ctx.lineWidth = 3; roundRect(ctx, px, panelY, pw, panelH, 26); ctx.stroke();
	ctx.fillStyle = "#ffd23f"; ctx.font = "bold 22px sans-serif"; ctx.fillText("MESSAGE", px + 40, panelY + 42);
	ctx.fillRect(px + 40, panelY + 54, 120, 3);
	ctx.fillStyle = "#ffffff"; ctx.font = `${MSG_FONT}px sans-serif`;
	lines.forEach((l, i) => ctx.fillText(l, px + 40, panelY + 100 + i * LINE_H, pw - 80));

	const fy = H - 70;
	ctx.fillStyle = "rgba(255,210,63,0.9)"; ctx.fillRect(0, fy - 10, W, 3);
	ctx.fillStyle = "#ffd23f"; ctx.font = "bold 22px sans-serif"; ctx.fillText("Hiraishin no Jutsu", 40, fy + 28);
	ctx.fillStyle = "#9fd3ff"; ctx.font = "18px sans-serif"; ctx.fillText("Éditeur : Camille Uchiha", 40, fy + 54);
	const now = new Date();
	ctx.textAlign = "right"; ctx.fillStyle = "#cfe3ff"; ctx.font = "18px sans-serif";
	ctx.fillText(now.toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" }), W - 40, fy + 28);
	ctx.fillText(now.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }), W - 40, fy + 54);
	drawBolt(ctx, W / 2, fy - 4, 60, 1);

	const cacheDir = path.join(__dirname, "cache");
	await fs.ensureDir(cacheDir);
	const file = path.join(cacheDir, `notification_${Date.now()}_${Math.floor(Math.random() * 1e4)}.png`);
	await fs.writeFile(file, canvas.toBuffer("image/png"));
	return file;
}

async function prepareForm(cardOpts, mediaAttachments, caption, usersData) {
	let media = [];
	try {
		if (Array.isArray(mediaAttachments) && mediaAttachments.length)
			media = await getStreamsFromAttachment(mediaAttachments);
	} catch (error) {
		console.error("[notification] Pièces jointes indisponibles :", error);
	}
	let file = null;
	try {
		cardOpts.avatar = await loadAvatar(usersData, cardOpts.userID);
		if (cardOpts.isGroup && cardOpts.groupImageUrl) {
			try { cardOpts.groupAvatar = await loadImage(await getImage(cardOpts.groupImageUrl)); }
			catch (e) { console.error("[notification] Photo du groupe indisponible:", e.message); }
		}
		file = await buildCard(cardOpts);
		return {
			form: { body: caption, attachment: [fs.createReadStream(file), ...media] },
			cleanup: () => setTimeout(() => fs.remove(file).catch(() => {}), 20000)
		};
	} catch (error) {
		console.error("[notification] Erreur carte Canvas:", error);
		if (file) await fs.remove(file).catch(() => {});
		const detailText = (cardOpts.details || []).map(([l, v]) => `• ${l} : ${v}`).join("\n");
		return {
			form: { body: `${caption}\n\n${detailText}\n\n💬 Message :\n${cardOpts.message}`, attachment: media },
			cleanup: () => {}
		};
	}
}

function send(api, form, threadID) {
	return new Promise((resolve, reject) => {
		api.sendMessage(form, threadID, (err, info) => err ? reject(err) : resolve(info));
	});
}

function frDate(d = new Date()) {
	return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });
}
function frTime(d = new Date()) {
	return d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function getMedia(event) {
	const attachments = [
		...(Array.isArray(event?.attachments) ? event.attachments : []),
		...(Array.isArray(event?.messageReply?.attachments) ? event.messageReply.attachments : [])
	];
	return attachments.filter(item => item && mediaTypes.includes(item.type));
}

module.exports = {
	config: {
		name: COMMAND_NAME,
		aliases: ["notify", "noti"],
		version: "3.3",
		author: "Camille 🩵",
		role: 2,
		description: {
			fr: "📨 Envoie une notification aux admins du bot",
			en: "📨 Send a notification to the bot admins"
		},
		category: "owner",
		guide: {
			fr: "{pn} <message> : envoie un message aux admins",
			en: "{pn} <message>: send a message to the bot admins"
		}
	},

	langs: {
		fr: {
			missingMessage: "⚠️ [MESSAGE VIDE]\n\nMême l'Éclair Jaune ne peut pas livrer un parchemin vide.",
			noAdmin: "💀 [AUCUN HOKAGE]\n\nAucun admin n'est configuré.",
			success: "⚡ [TRANSMISSION RÉUSSIE]\n\nMessage envoyé à %1 admin(s).\n\n%2",
			failed: "⚠️ [ÉCHEC DU HIRAISHIN]\n\nImpossible d'envoyer à %1 admin(s).\n\n%2",
			missingPermission: "⛔ Seuls les admins du bot peuvent répondre à cette notification.",
			replySent: "✅ Réponse envoyée.",
			replyFailed: "⚠️ Impossible d'envoyer la réponse.",
			missingReply: "⚠️ Écris une réponse ou joins une pièce jointe."
		},
		en: {
			missingMessage: "⚠️ [EMPTY MESSAGE]\n\nNo message was provided.",
			noAdmin: "💀 [NO ADMIN]\n\nNo bot admin is configured.",
			success: "⚡ [MESSAGE SENT]\n\nMessage sent to %1 admin(s).\n\n%2",
			failed: "⚠️ [SEND FAILED]\n\nCould not send to %1 admin(s).\n\n%2",
			missingPermission: "⛔ Only bot admins can reply to this notification.",
			replySent: "✅ Reply sent.",
			replyFailed: "⚠️ Could not send the reply.",
			missingReply: "⚠️ Write a reply or attach a file."
		}
	},

	onStart: async function ({ args, message, event, usersData, threadsData, api, getLang }) {
		const config = global.GoatBot?.config;
		const adminBot = Array.isArray(config?.adminBot) ? config.adminBot.map(String) : [];
		if (!args[0]) return message.reply(getLang("missingMessage"));
		if (!adminBot.length) return message.reply(getLang("noAdmin"));

		const senderID = event?.senderID || event?.userID || "";
		const threadID = event?.threadID;
		const isGroup = Boolean(event?.isGroup);
		const senderName = (await usersData.getName(senderID).catch(() => null)) || "Inconnu";
		const media = getMedia(event);

		let threadName = "";
		let memberCount = "";
		let groupImageUrl = "";
		if (isGroup) {
			try {
				const threadInfo = (await threadsData.get(threadID)) || {};
				threadName = threadInfo.threadName || "Sans nom";
				groupImageUrl = threadInfo.imageSrc || "";
				if (Array.isArray(threadInfo.members)) memberCount = String(threadInfo.members.length);
			} catch (e) { threadName = "Inconnu"; }
			if (!groupImageUrl) {
				try {
					const fbInfo = await new Promise((resolve, reject) => {
						api.getThreadInfo(threadID, (err, res) => err ? reject(err) : resolve(res));
					});
					groupImageUrl = fbInfo?.imageSrc || "";
					if (threadName === "Sans nom" && fbInfo?.threadName) threadName = fbInfo.threadName;
				} catch (e) { console.error("[notification] getThreadInfo a échoué:", e.message || e); }
			}
		}

		const now = new Date();
		const details = [
			["Nom", senderName], ["ID", senderID], ["Profil", `facebook.com/${senderID}`],
			["Terrain", isGroup ? `Groupe : ${threadName}` : "Message privé"]
		];
		if (isGroup) {
			details.push(["ID du groupe", threadID]);
			if (memberCount) details.push(["Membres", memberCount]);
		}
		details.push(
			["Date", frDate(now)], ["Heure", frTime(now)],
			["Pièces jointes", media.length ? `${media.length} fichier(s)` : "Aucune"],
			["ID du message", event?.messageID || "—"]
		);

		const { form, cleanup } = await prepareForm({
			title: "NOTIFICATION DU VILLAGE", subtitle: "Transmission vers les admins du bot",
			name: senderName, userID: senderID, badge: "NOTIFICATION ENTRANTE", isGroup,
			groupName: threadName, groupImageUrl, details, message: args.join(" ")
		}, media, `⚡ Nouvelle notification de ${senderName} (${senderID})`, usersData);

		const successIDs = [];
		const failedIDs = [];
		for (const uid of adminBot) {
			try {
				const sent = await send(api, form, uid);
				successIDs.push(uid);
				global.GoatBot.onReply.set(sent.messageID, {
					commandName: COMMAND_NAME,
					type: "userCallAdmin",
					threadID,
					messageIDSender: event?.messageID
				});
			} catch (err) { failedIDs.push(uid); }
		}
		cleanup();

		let result = "";
		if (successIDs.length) result += getLang("success", successIDs.length, "✔️");
		if (failedIDs.length) result += (result ? "\n\n" : "") + getLang("failed", failedIDs.length, "❌");
		return message.reply(result);
	},

	onReply: async function ({ args, event, api, message, Reply, usersData, getLang }) {
		const senderID = String(event?.senderID || event?.userID || "");
		const adminBot = Array.isArray(global.GoatBot?.config?.adminBot)
			? global.GoatBot.config.adminBot.map(String)
			: [];

		if (Reply.type === "userCallAdmin" && !adminBot.includes(senderID))
			return message.reply(getLang("missingPermission"));

		const media = getMedia(event).filter(item => !item?.messageReply);
		const text = Array.isArray(args) ? args.join(" ").trim() : "";
		if (!text && !media.length) return message.reply(getLang("missingReply"));

		const senderName = (await usersData.getName(senderID).catch(() => null)) || "Inconnu";
		const now = new Date();
		const baseDetails = [
			["Nom", senderName], ["ID", senderID], ["Profil", `facebook.com/${senderID}`],
			["Date", frDate(now)], ["Heure", frTime(now)],
			["Pièces jointes", media.length ? `${media.length} fichier(s)` : "Aucune"]
		];

		if (Reply.type === "userCallAdmin") {
			const { form, cleanup } = await prepareForm({
				title: "RÉPONSE DU HOKAGE", subtitle: "Un admin t'a répondu",
				name: senderName, userID: senderID, badge: "ADMIN DU BOT",
				details: baseDetails, message: text || "(pièce jointe)"
			}, media, `⚡ Réponse de ${senderName}`, usersData);
			try {
				const info = await send(api, form, Reply.threadID);
				message.reply(getLang("replySent"));
				global.GoatBot.onReply.set(info.messageID, {
					commandName: COMMAND_NAME,
					type: "adminReply",
					threadID: event?.threadID,
					messageIDSender: event?.messageID
				});
			} catch (err) { message.reply(getLang("replyFailed")); }
			cleanup();
			return;
		}

		if (Reply.type === "adminReply") {
			const { form, cleanup } = await prepareForm({
				title: "RÉPONSE DU SHINOBI", subtitle: "Le joueur t'a répondu",
				name: senderName, userID: senderID, badge: "NOTIFICATION ENTRANTE",
				details: baseDetails, message: text || "(pièce jointe)"
			}, media, `⚡ ${senderName} (${senderID}) a répondu`, usersData);
			try {
				const info = await send(api, form, Reply.threadID);
				message.reply(getLang("replySent"));
				global.GoatBot.onReply.set(info.messageID, {
					commandName: COMMAND_NAME,
					type: "userCallAdmin",
					threadID: event?.threadID,
					messageIDSender: event?.messageID
				});
			} catch (err) { message.reply(getLang("replyFailed")); }
			cleanup();
		}
	}
};
