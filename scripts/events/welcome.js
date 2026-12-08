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

// Nombre maximum de cartes envoyées si beaucoup de membres arrivent d'un coup
const MAX_CARDS = 5;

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
			console.error("[welcome] Avatar indisponible pour", userID, "-", e.message);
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
function drawRasengan(ctx, x, y, r, alpha = 1) {
	ctx.save();
	ctx.globalAlpha = alpha;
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
	ctx.restore();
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

// Photo ronde avec anneau ; repli : initiale du nom
function drawRoundAvatar(ctx, img, name, x, y, r, ring, ringWidth) {
	ctx.save();
	ctx.beginPath();
	ctx.arc(x, y, r, 0, Math.PI * 2);
	ctx.closePath();
	ctx.clip();
	if (img) ctx.drawImage(img, x - r, y - r, r * 2, r * 2);
	else {
		ctx.fillStyle = "#1d3f7a";
		ctx.fillRect(x - r, y - r, r * 2, r * 2);
		ctx.fillStyle = "#9fd3ff";
		ctx.font = `bold ${Math.round(r * 0.9)}px sans-serif`;
		ctx.textAlign = "center";
		ctx.fillText((name || "?").charAt(0).toUpperCase(), x, y + r * 0.3);
		ctx.textAlign = "left";
	}
	ctx.restore();
	ctx.strokeStyle = ring;
	ctx.lineWidth = ringWidth;
	ctx.beginPath();
	ctx.arc(x, y, r, 0, Math.PI * 2);
	ctx.stroke();
}

function drawPill(ctx, text, cx, y, bg, fg) {
	ctx.font = "bold 18px sans-serif";
	const w = Math.min(300, ctx.measureText(text).width + 40);
	ctx.fillStyle = bg;
	roundRect(ctx, cx - w / 2, y, w, 34, 17);
	ctx.fill();
	ctx.fillStyle = fg;
	ctx.textAlign = "center";
	ctx.fillText(text, cx, y + 23, w - 20);
	ctx.textAlign = "left";
}

/*
 * Carte Minato entrée/sortie. Renvoie le chemin du PNG.
 * opts : { title, subtitle, accent, mainLabel, main:{name,avatar,gray}, actor:{name,avatar,label,self}, groupName, groupImg, cardName }
 */
async function buildCard(opts) {
	const W = 1000, H = 660;
	const accent = opts.accent || "#ffd23f";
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
	ctx.fillStyle = "rgba(6, 14, 35, 0.80)";
	ctx.fillRect(0, 0, W, H);

	const glow1 = ctx.createRadialGradient(W - 100, 160, 10, W - 100, 160, 400);
	glow1.addColorStop(0, "rgba(80,170,255,0.28)");
	glow1.addColorStop(1, "rgba(80,170,255,0)");
	ctx.fillStyle = glow1;
	ctx.fillRect(0, 0, W, H);
	const glow2 = ctx.createRadialGradient(80, H - 80, 10, 80, H - 80, 340);
	glow2.addColorStop(0, "rgba(255,210,63,0.20)");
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
	ctx.font = "bold 50px sans-serif";
	ctx.fillText(opts.title, 150, 70, 640);
	ctx.font = "italic 24px sans-serif";
	ctx.fillText(opts.subtitle, 152, 106, 640);

	drawKunai(ctx, W - 90, 52, 0.85, Math.PI / 4);
	drawBolt(ctx, W - 190, 10, 100, -1);
	drawBolt(ctx, W - 250, 20, 80, 1);

	// ---------- Membre principal (arrive / part) ----------
	const ax = 230, ay = 300, ar = 105;
	[1.5, 1.32, 1.17].forEach((k, i) => {
		ctx.strokeStyle = accent + (["30", "50", "70"][i]);
		ctx.lineWidth = 3;
		ctx.beginPath();
		ctx.arc(ax, ay, ar * k, 0, Math.PI * 2);
		ctx.stroke();
	});
	drawRasengan(ctx, ax, ay, ar + 36, opts.main.gray ? 0.45 : 1);
	drawRoundAvatar(ctx, opts.main.avatar, opts.main.name, ax, ay, ar, accent, 7);
	if (opts.main.gray) {
		ctx.save();
		ctx.beginPath();
		ctx.arc(ax, ay, ar - 3, 0, Math.PI * 2);
		ctx.clip();
		ctx.fillStyle = "rgba(60, 60, 70, 0.42)";
		ctx.fillRect(ax - ar, ay - ar, ar * 2, ar * 2);
		ctx.restore();
	}

	ctx.textAlign = "center";
	ctx.fillStyle = "#ffffff";
	ctx.font = "bold 34px sans-serif";
	ctx.fillText(opts.main.name, ax, ay + ar + 56, 380);
	drawPill(ctx, opts.mainLabel, ax, ay + ar + 72, accent, "#0b1d3a");
	ctx.textAlign = "left";

	// ---------- Lien + auteur de l'action ----------
	const bx = 770, by = 300, br = 82;
	if (!opts.actor.self) {
		// Flèche de l'auteur vers le membre
		const x1 = bx - br - 25, x2 = ax + ar + 40;
		const g = ctx.createLinearGradient(x1, 0, x2, 0);
		g.addColorStop(0, "rgba(255,210,63,0.9)");
		g.addColorStop(1, "rgba(80,170,255,0.9)");
		ctx.strokeStyle = g;
		ctx.lineWidth = 5;
		ctx.setLineDash([14, 10]);
		ctx.beginPath();
		ctx.moveTo(x1, by);
		ctx.lineTo(x2 + 14, by);
		ctx.stroke();
		ctx.setLineDash([]);
		ctx.fillStyle = "rgba(80,170,255,0.95)";
		ctx.beginPath();
		ctx.moveTo(x2, by);
		ctx.lineTo(x2 + 26, by - 16);
		ctx.lineTo(x2 + 26, by + 16);
		ctx.closePath();
		ctx.fill();
		drawBolt(ctx, (x1 + x2) / 2 - 20, by - 70, 55, 1);
	}

	ctx.fillStyle = "rgba(8, 20, 48, 0.55)";
	ctx.beginPath();
	ctx.arc(bx, by, br + 14, 0, Math.PI * 2);
	ctx.fill();

	if (opts.actor.self) {
		ctx.fillStyle = "#12305c";
		ctx.beginPath();
		ctx.arc(bx, by, br, 0, Math.PI * 2);
		ctx.fill();
		drawLeafSymbol(ctx, bx - 14, by + 4, 40, "#ffd23f");
		ctx.strokeStyle = "#ffd23f";
		ctx.lineWidth = 5;
		ctx.beginPath();
		ctx.arc(bx, by, br, 0, Math.PI * 2);
		ctx.stroke();
	} else {
		drawRoundAvatar(ctx, opts.actor.avatar, opts.actor.name, bx, by, br, "#ffd23f", 6);
	}

	ctx.textAlign = "center";
	ctx.fillStyle = "#ffffff";
	ctx.font = "bold 30px sans-serif";
	ctx.fillText(opts.actor.name, bx, by + br + 50, 340);
	drawPill(ctx, opts.actor.label, bx, by + br + 66, "#ffd23f", "#0b1d3a");
	ctx.textAlign = "left";

	// ---------- Bandeau du groupe ----------
	const sy = 540;
	ctx.fillStyle = "rgba(8, 20, 48, 0.72)";
	roundRect(ctx, 40, sy, W - 80, 62, 20);
	ctx.fill();
	ctx.strokeStyle = "#ffd23f";
	ctx.lineWidth = 2;
	roundRect(ctx, 40, sy, W - 80, 62, 20);
	ctx.stroke();

	drawRoundAvatar(ctx, opts.groupImg, opts.groupName, 82, sy + 31, 22, "#4ab5ff", 3);
	ctx.fillStyle = "#ffffff";
	ctx.font = "bold 24px sans-serif";
	ctx.fillText(`Groupe : ${opts.groupName}`, 120, sy + 40, 560);

	const now = new Date();
	ctx.textAlign = "right";
	ctx.fillStyle = "#cfe3ff";
	ctx.font = "19px sans-serif";
	ctx.fillText(
		now.toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" }) + " • " +
		now.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }),
		W - 65, sy + 38, 300
	);
	ctx.textAlign = "left";

	// ---------- Pied de carte ----------
	ctx.fillStyle = "rgba(255, 210, 63, 0.9)";
	ctx.fillRect(0, H - 46, W, 3);
	ctx.fillStyle = "#9fd3ff";
	ctx.font = "18px sans-serif";
	ctx.textAlign = "center";
	ctx.fillText("Hiraishin no Jutsu  •  Éditeur : Camille Uchiha", W / 2, H - 14);
	ctx.textAlign = "left";

	const cacheDir = path.join(__dirname, "cache");
	await fs.ensureDir(cacheDir);
	const file = path.join(cacheDir, `${opts.cardName}_${Date.now()}_${Math.floor(Math.random() * 1e4)}.png`);
	await fs.writeFile(file, canvas.toBuffer("image/png"));
	return file;
}

function sendAsync(api, msg, threadID) {
	return new Promise(resolve => {
		api.sendMessage(msg, threadID, err => {
			if (err) console.error("[welcome] Erreur d'envoi :", err);
			resolve();
		});
	});
}

/* ================================ ÉVÉNEMENT ================================ */

module.exports = {
	config: {
		name: "welcome",
		version: "2.0.0",
		author: "Camille Uchiha 🎀",
		countDown: 5,
		role: 0,
		description: "Bienvenue avec carte Minato : photo du nouveau membre et de la personne qui l'a ajouté",
		category: "events"
	},

	// GoatBot V2 : onStart reçoit l'événement et renvoie la fonction à exécuter
	onStart: async ({ api, event, threadsData, usersData }) => {
		if (event.logMessageType !== "log:subscribe") return;

		return async function () {
			const logData = event.logMessageData || {};
			const addedParticipants = logData.addedParticipants || [];
			if (!Array.isArray(addedParticipants) || addedParticipants.length === 0) return;

			const threadID = event.threadID;
			if (!threadID) return;

			const threadData = (await threadsData.get(threadID)) || {};
			// Si l'admin a désactivé le message de bienvenue
			if (threadData.settings && threadData.settings.sendWelcomeMessage === false) return;

			const threadName = threadData.threadName || "ce groupe";
			const botID = String(api.getCurrentUserID());
			const author = event.author ? String(event.author) : "";

			// Photo du groupe (facultative)
			let groupImg = null;
			if (threadData.imageSrc) {
				try {
					groupImg = await loadImage(await getImage(threadData.imageSrc));
				} catch (e) { /* on continue sans */ }
			}

			// Auteur de l'ajout : nom + photo
			let inviterName = "";
			let inviterAvatar = null;
			if (author) {
				try {
					inviterName = (await usersData.getName(author)) || "";
				} catch (e) { /* nom vide */ }
				inviterAvatar = await loadAvatar(usersData, author);
			}

			const cacheFiles = [];
			let sent = 0;

			for (const participant of addedParticipants) {
				const userID = String(participant.userFbId || participant.userID || participant.id || "");
				if (!userID) continue;

				const fullName = participant.fullName || participant.name || "Nouveau membre";
				const isBot = userID === botID;
				const joinedAlone = !author || author === userID;

				// Trop de nouveaux d'un coup : on limite le nombre de cartes
				if (sent >= MAX_CARDS) continue;
				sent++;

				// ---------- Texte d'accompagnement ----------
				let body;
				if (isBot) {
					body =
						`⚡ [ME VOILÀ, LE VILLAGE !] ⚡\n\n` +
						`🟡 Je suis Minato, l'Éclair Jaune de Konoha.\n` +
						`🍃 Merci à ${inviterName || "quelqu'un"} de m'avoir ajouté dans ${threadName}.\n\n` +
						`🌀 Système activé. Bot connecté avec succès.`;
				} else {
					body =
						`⚡ [BIENVENUE AU VILLAGE] ⚡\n\n` +
						`🍃 ${fullName} rejoint ${threadName}.\n` +
						(joinedAlone
							? `🌀 Arrivée libre dans le groupe.\n\n`
							: `🌀 Ajouté(e) par ${inviterName || "quelqu'un"}.\n\n`) +
						`⚡ Prends le temps de découvrir le groupe et de lire le règlement.`;
				}

				// ---------- Carte Canvas ----------
				try {
					const avatar = await loadAvatar(usersData, userID);
					const file = await buildCard({
						cardName: "welcome",
						title: isBot ? "ME VOILÀ, LE VILLAGE !" : "BIENVENUE AU VILLAGE",
						subtitle: isBot ? "Le bot rejoint le groupe" : "Un nouveau shinobi rejoint le groupe",
						accent: "#ffd23f",
						mainLabel: isBot ? "MINI BOT" : "NOUVEAU MEMBRE",
						main: { name: fullName, avatar, gray: false },
						actor: {
							name: joinedAlone ? "Lui-même / elle-même" : (inviterName || "Quelqu'un"),
							avatar: inviterAvatar,
							label: joinedAlone ? "ARRIVÉE LIBRE" : "AJOUTÉ PAR",
							self: joinedAlone
						},
						groupName: threadName,
						groupImg
					});
					cacheFiles.push(file);
					await sendAsync(api, { body, attachment: fs.createReadStream(file) }, threadID);
				} catch (error) {
					console.error("[welcome] Erreur lors de la génération de la carte :", error);
					await sendAsync(api, body, threadID);
				}
			}

			// Nettoyage des fichiers temporaires
			setTimeout(() => cacheFiles.forEach(f => fs.remove(f).catch(() => {})), 20000);

			// Si certains membres n'ont pas eu de carte
			const extra = addedParticipants.length - sent;
			if (extra > 0) {
				await sendAsync(api, `🍃 … et ${extra} autre(s) shinobi rejoignent aussi ${threadName}. Bienvenue à tous !`, threadID);
			}
		};
	}
};
