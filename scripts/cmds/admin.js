const fs = require("fs-extra");
const path = require("path");
const axios = require("axios");
const { createCanvas, loadImage } = require("canvas");

const { config } = global.GoatBot;

// Token public utilisé par GoatBot pour récupérer les avatars Facebook
const FB_TOKEN = "6628568379%7Cc1e620fa708a1d5696fb991c1bde5662";

// Photos de Minato utilisées comme fond de carte (une au hasard)
const PHOTOS = [
	"https://i.ibb.co/60dWkPDS/38d69b144426.jpg",
	"https://i.ibb.co/6RYyqZzf/ceeb07a68b2a.jpg",
	"https://i.ibb.co/GvkJwMFd/db4dccc26af4.jpg"
];

const MAX_PER_SECTION = 10;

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
	urls.push(`https://graph.facebook.com/${userID}/picture?width=300&height=300&access_token=${FB_TOKEN}`);

	for (const url of urls) {
		try {
			return await loadImage(await getImage(url));
		} catch (e) {
			console.error("[admin] Avatar indisponible pour", userID, "-", e.message);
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

/*
 * Carte Minato pour la gestion des admins. Renvoie le chemin du PNG.
 * opts : {
 *   title, subtitle, byName, byID, byAvatar,
 *   sections: [{ label, tag, color, entries: [{ uid, name, avatar }], extra }]
 * }
 */
async function buildAdminCard(opts) {
	const W = 1000;
	const ROW_H = 84;
	const sections = opts.sections.filter(s => s.entries.length);

	// Hauteur : en-tête + sections + pied
	let sectionsH = 0;
	for (const s of sections) {
		sectionsH += 70 + s.entries.length * ROW_H + (s.extra ? 50 : 0) + 20 + 24;
	}
	if (!sections.length) sectionsH = 160;
	const H = 136 + 30 + sectionsH + 120;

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

	const glow1 = ctx.createRadialGradient(W - 100, 140, 10, W - 100, 140, 380);
	glow1.addColorStop(0, "rgba(80,170,255,0.28)");
	glow1.addColorStop(1, "rgba(80,170,255,0)");
	ctx.fillStyle = glow1;
	ctx.fillRect(0, 0, W, H);
	const glow2 = ctx.createRadialGradient(80, H - 80, 10, 80, H - 80, 320);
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

	// ---------- Sections ----------
	let y = 136 + 30;
	if (!sections.length) {
		ctx.fillStyle = "#cfe3ff";
		ctx.font = "italic 30px sans-serif";
		ctx.textAlign = "center";
		ctx.fillText("Aucun admin à afficher.", W / 2, y + 80);
		ctx.textAlign = "left";
	}

	for (const s of sections) {
		const secH = 70 + s.entries.length * ROW_H + (s.extra ? 50 : 0) + 20;

		// Panneau
		ctx.fillStyle = "rgba(8, 20, 48, 0.72)";
		roundRect(ctx, 40, y, W - 80, secH, 26);
		ctx.fill();
		ctx.strokeStyle = s.color;
		ctx.lineWidth = 3;
		roundRect(ctx, 40, y, W - 80, secH, 26);
		ctx.stroke();

		// Titre de section
		ctx.fillStyle = s.color;
		ctx.font = "bold 24px sans-serif";
		ctx.fillText(s.label, 75, y + 44);
		ctx.fillRect(75, y + 54, 110, 3);

		// Lignes
		s.entries.forEach((en, i) => {
			const cy = y + 70 + i * ROW_H + ROW_H / 2;
			const cx = 115;
			const r = 33;

			if (i > 0) {
				ctx.fillStyle = "rgba(255,255,255,0.08)";
				ctx.fillRect(75, cy - ROW_H / 2, W - 150, 1);
			}

			// Avatar
			ctx.save();
			ctx.beginPath();
			ctx.arc(cx, cy, r, 0, Math.PI * 2);
			ctx.closePath();
			ctx.clip();
			if (en.avatar) ctx.drawImage(en.avatar, cx - r, cy - r, r * 2, r * 2);
			else {
				ctx.fillStyle = "#1d3f7a";
				ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
				ctx.fillStyle = "#9fd3ff";
				ctx.font = "bold 34px sans-serif";
				ctx.textAlign = "center";
				ctx.fillText((en.name || "?").charAt(0).toUpperCase(), cx, cy + 12);
				ctx.textAlign = "left";
			}
			ctx.restore();
			ctx.strokeStyle = s.color;
			ctx.lineWidth = 4;
			ctx.beginPath();
			ctx.arc(cx, cy, r, 0, Math.PI * 2);
			ctx.stroke();

			// Nom + ID
			ctx.fillStyle = "#ffffff";
			ctx.font = "bold 28px sans-serif";
			ctx.fillText(en.name || "Inconnu", 170, cy - 2, 520);
			ctx.fillStyle = "#9fd3ff";
			ctx.font = "20px sans-serif";
			ctx.fillText(`ID : ${en.uid}`, 170, cy + 26, 520);

			// Étiquette à droite
			ctx.font = "bold 18px sans-serif";
			const tw = Math.min(190, ctx.measureText(s.tag).width + 36);
			ctx.fillStyle = s.color;
			roundRect(ctx, W - 75 - tw, cy - 17, tw, 34, 17);
			ctx.fill();
			ctx.fillStyle = "#0b1d3a";
			ctx.textAlign = "center";
			ctx.fillText(s.tag, W - 75 - tw / 2, cy + 6, tw - 14);
			ctx.textAlign = "left";
		});

		if (s.extra) {
			ctx.fillStyle = "#cfe3ff";
			ctx.font = "italic 22px sans-serif";
			ctx.fillText(`… et ${s.extra} autre(s)`, 170, y + 70 + s.entries.length * ROW_H + 30);
		}

		y += secH + 24;
	}

	// ---------- Pied de carte ----------
	const fy = H - 100;
	ctx.fillStyle = "rgba(255, 210, 63, 0.9)";
	ctx.fillRect(0, fy - 10, W, 3);

	// Auteur de l'action
	if (opts.byName) {
		const bx = 70, by = fy + 38, br = 24;
		ctx.save();
		ctx.beginPath();
		ctx.arc(bx, by, br, 0, Math.PI * 2);
		ctx.closePath();
		ctx.clip();
		if (opts.byAvatar) ctx.drawImage(opts.byAvatar, bx - br, by - br, br * 2, br * 2);
		else {
			ctx.fillStyle = "#1d3f7a";
			ctx.fillRect(bx - br, by - br, br * 2, br * 2);
		}
		ctx.restore();
		ctx.strokeStyle = "#ffd23f";
		ctx.lineWidth = 3;
		ctx.beginPath();
		ctx.arc(bx, by, br, 0, Math.PI * 2);
		ctx.stroke();

		ctx.fillStyle = "#ffd23f";
		ctx.font = "bold 20px sans-serif";
		ctx.fillText("Action effectuée par", 110, fy + 30);
		ctx.fillStyle = "#ffffff";
		ctx.font = "20px sans-serif";
		ctx.fillText(opts.byName, 110, fy + 56, 400);
	}

	ctx.fillStyle = "#ffd23f";
	ctx.font = "bold 22px sans-serif";
	ctx.textAlign = "center";
	ctx.fillText("Hiraishin no Jutsu", W / 2 + 110, fy + 30);
	ctx.fillStyle = "#9fd3ff";
	ctx.font = "18px sans-serif";
	ctx.fillText("Éditeur : Camille Uchiha", W / 2 + 110, fy + 56);

	const now = new Date();
	ctx.textAlign = "right";
	ctx.fillStyle = "#cfe3ff";
	ctx.font = "18px sans-serif";
	ctx.fillText(now.toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" }), W - 40, fy + 30);
	ctx.fillText(now.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }), W - 40, fy + 56);
	ctx.textAlign = "left";
	drawBolt(ctx, W / 2 - 80, fy - 4, 50, 1);

	const cacheDir = path.join(__dirname, "cache");
	await fs.ensureDir(cacheDir);
	const file = path.join(cacheDir, `admin_${Date.now()}_${Math.floor(Math.random() * 1e4)}.png`);
	await fs.writeFile(file, canvas.toBuffer("image/png"));
	return file;
}

// Prépare les entrées (nom + avatar) d'une section
async function makeEntries(usersData, uids) {
	const shown = uids.slice(0, MAX_PER_SECTION);
	const entries = await Promise.all(shown.map(async uid => ({
		uid,
		name: (await usersData.getName(uid).catch(() => null)) || "Inconnu",
		avatar: await loadAvatar(usersData, uid)
	})));
	return { entries, extra: Math.max(0, uids.length - shown.length) };
}

// Envoie la carte Minato + le texte ; retombe sur le texte seul en cas d'erreur
async function replyCard(message, usersData, event, cardOpts, body) {
	let file = null;
	try {
		const byID = event.senderID;
		cardOpts.byID = byID;
		cardOpts.byName = (await usersData.getName(byID).catch(() => null)) || "Inconnu";
		cardOpts.byAvatar = await loadAvatar(usersData, byID);
		file = await buildAdminCard(cardOpts);
		return await message.reply({ body, attachment: fs.createReadStream(file) });
	} catch (error) {
		console.error("[admin] Erreur carte Canvas :", error);
		return message.reply(body);
	} finally {
		if (file) setTimeout(() => fs.remove(file).catch(() => {}), 15000);
	}
}

/* ================================ COMMANDE ================================ */

module.exports = {
	config: {
		name: "admin",
		version: "3.0",
		author: "Camille 🩵",
		countDown: 5,
		role: 2,
		description: {
			fr: "Gestion des admins du bot (cartes Minato)"
		},
		category: "box chat",
		guide: {
			fr:
				"{pn} add <@tag | uid | réponse> : ajoute un admin\n" +
				"{pn} remove <@tag | uid> : retire un admin\n" +
				"{pn} list : affiche les admins"
		}
	},

	langs: {
		fr: {
			added:
`⚡ [NOUVEAUX GARDIENS] ⚡

🍃 %1 shinobi rejoignent le conseil des admins :

%2

🌀 Que l'Éclair Jaune veille sur eux.`,

			alreadyAdmin:
`\n⚡ [DÉJÀ AU CONSEIL]

%1 shinobi étaient déjà admins :

%2

🍃 Inutile de renforcer ce qui est déjà au sommet.`,

			missingIdAdd:
`⚠️ [AUCUN SHINOBI]

🍃 Tag quelqu'un, réponds à un message ou donne un ID.`,

			removed:
`⚡ [FIN DE MISSION] ⚡

🍃 %1 admin(s) quittent le conseil :

%2

🌀 Le village continue sans eux.`,

			notAdmin:
`\n⚡ [PAS ADMIN]

%1 shinobi n'ont jamais fait partie du conseil :

%2

🍃 Rien à retirer ici.`,

			missingIdRemove:
`⚠️ [CIBLE INTROUVABLE]

🍃 Tag quelqu'un ou donne un ID à retirer.`,

			listAdmin:
`⚡ [CONSEIL DES ADMINS] ⚡

🍃 Les gardiens du Mini Bot :

%1

🌀 « Je suis l'Éclair Jaune de Konoha. »`
		}
	},

	onStart: async function ({ message, args, usersData, event, getLang }) {
		switch (args[0]) {

			case "add":
			case "-a": {
				if (!args[1] && !event.messageReply && !Object.keys(event.mentions || {}).length)
					return message.reply(getLang("missingIdAdd"));

				let uids = [];

				if (Object.keys(event.mentions || {}).length > 0)
					uids = Object.keys(event.mentions);
				else if (event.messageReply)
					uids.push(event.messageReply.senderID);
				else
					uids = args.filter(arg => !isNaN(arg));

				uids = [...new Set(uids.map(String))];
				if (!uids.length) return message.reply(getLang("missingIdAdd"));

				const notAdminIds = [];
				const adminIds = [];

				for (const uid of uids) {
					if (config.adminBot.includes(uid))
						adminIds.push(uid);
					else
						notAdminIds.push(uid);
				}

				config.adminBot.push(...notAdminIds);
				fs.writeFileSync(global.client.dirConfig, JSON.stringify(config, null, 2));

				const newNames = await Promise.all(
					notAdminIds.map(uid => usersData.getName(uid).then(name => ({ uid, name })))
				);

				const body =
					(notAdminIds.length > 0
						? getLang("added", notAdminIds.length,
							newNames.map(({ uid, name }) => `👤 ${name} (${uid})`).join("\n"))
						: "") +
					(adminIds.length > 0
						? getLang("alreadyAdmin", adminIds.length,
							adminIds.map(uid => `• ${uid}`).join("\n"))
						: "");

				const added = await makeEntries(usersData, notAdminIds);
				const already = await makeEntries(usersData, adminIds);

				return replyCard(message, usersData, event, {
					title: "NOUVEAUX ADMINS",
					subtitle: "Le village accueille de nouveaux gardiens",
					sections: [
						{ label: "REJOINT LE CONSEIL", tag: "PROMU", color: "#ffd23f", ...added },
						{ label: "DÉJÀ ADMINS", tag: "DÉJÀ ADMIN", color: "#6bd6ff", ...already }
					]
				}, body);
			}

			case "remove":
			case "-r": {
				if (!args[1] && !Object.keys(event.mentions || {}).length)
					return message.reply(getLang("missingIdRemove"));

				let uids = [];

				if (Object.keys(event.mentions || {}).length > 0)
					uids = Object.keys(event.mentions);
				else
					uids = args.filter(arg => !isNaN(arg));

				uids = [...new Set(uids.map(String))];
				if (!uids.length) return message.reply(getLang("missingIdRemove"));

				const notAdminIds = [];
				const adminIds = [];

				for (const uid of uids) {
					if (config.adminBot.includes(uid))
						adminIds.push(uid);
					else
						notAdminIds.push(uid);
				}

				// Noms et avatars récupérés AVANT le retrait
				const removedNames = await Promise.all(
					adminIds.map(uid => usersData.getName(uid).then(name => ({ uid, name })))
				);
				const removed = await makeEntries(usersData, adminIds);
				const notAdmin = await makeEntries(usersData, notAdminIds);

				for (const uid of adminIds)
					config.adminBot.splice(config.adminBot.indexOf(uid), 1);
				fs.writeFileSync(global.client.dirConfig, JSON.stringify(config, null, 2));

				const body =
					(adminIds.length > 0
						? getLang("removed", adminIds.length,
							removedNames.map(({ uid, name }) => `👤 ${name} (${uid})`).join("\n"))
						: "") +
					(notAdminIds.length > 0
						? getLang("notAdmin", notAdminIds.length,
							notAdminIds.map(uid => `• ${uid}`).join("\n"))
						: "");

				return replyCard(message, usersData, event, {
					title: "ADMINS RETIRÉS",
					subtitle: "Ils quittent le conseil du village",
					sections: [
						{ label: "QUITTENT LE CONSEIL", tag: "RETIRÉ", color: "#ff8a5c", ...removed },
						{ label: "N'ÉTAIENT PAS ADMINS", tag: "NON ADMIN", color: "#6bd6ff", ...notAdmin }
					]
				}, body);
			}

			case "list":
			case "-l": {
				const all = config.adminBot.map(String);

				const names = await Promise.all(
					all.map(uid => usersData.getName(uid).then(name => ({ uid, name })))
				);
				const body = getLang("listAdmin",
					names.map(({ uid, name }) => `👤 ${name} (${uid})`).join("\n") || "Aucun admin."
				);

				const list = await makeEntries(usersData, all);

				return replyCard(message, usersData, event, {
					title: "CONSEIL DES ADMINS",
					subtitle: `Les gardiens du Mini Bot (${all.length})`,
					sections: [
						{ label: "ADMINS DU BOT", tag: "ADMIN", color: "#ffd23f", ...list }
					]
				}, body);
			}

			default:
				return message.SyntaxError();
		}
	}
};
