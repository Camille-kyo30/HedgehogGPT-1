const fs = require("fs-extra");
const path = require("path");
const os = require("os");
const axios = require("axios");
const moment = require("moment-timezone");
const { createCanvas, loadImage } = require("canvas");

// Fuseau horaire affiché sur la carte
const TIMEZONE = "Africa/Douala";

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

// Panneau doré arrondi
function drawPanel(ctx, x, y, w, h, color = "#ffd23f") {
	ctx.fillStyle = "rgba(8, 20, 48, 0.74)";
	roundRect(ctx, x, y, w, h, 24);
	ctx.fill();
	ctx.strokeStyle = color;
	ctx.lineWidth = 3;
	roundRect(ctx, x, y, w, h, 24);
	ctx.stroke();
}

// Barre de progression (fraction entre 0 et 1)
function drawBar(ctx, x, y, w, h, fraction, colorA, colorB) {
	const f = Math.max(0, Math.min(1, fraction));
	ctx.fillStyle = "rgba(255,255,255,0.12)";
	roundRect(ctx, x, y, w, h, h / 2);
	ctx.fill();
	if (f > 0.01) {
		const g = ctx.createLinearGradient(x, 0, x + w, 0);
		g.addColorStop(0, colorA);
		g.addColorStop(1, colorB);
		ctx.fillStyle = g;
		roundRect(ctx, x, y, Math.max(h, w * f), h, h / 2);
		ctx.fill();
	}
}

function formatTime(t) {
	const d = Math.floor(t / 86400);
	const h = Math.floor((t % 86400) / 3600);
	const m = Math.floor((t % 3600) / 60);
	const s = Math.floor(t % 60);
	return `${d}j ${h}h ${m}m ${s}s`;
}

// Génère la carte Minato du rapport système et renvoie le chemin du PNG
async function buildUptimeCard(data) {
	const W = 1000, H = 710;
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
	ctx.fillText("RAPPORT DU VILLAGE", 150, 70, 640);
	ctx.font = "italic 24px sans-serif";
	ctx.fillText("Hiraishin no Jutsu : le système veille", 152, 106, 640);

	drawKunai(ctx, W - 90, 52, 0.85, Math.PI / 4);
	drawBolt(ctx, W - 190, 10, 100, -1);
	drawBolt(ctx, W - 250, 20, 80, 1);

	const PW = 440, PH = 200;
	const x1 = 40, x2 = 520, y1 = 170, y2 = 390;

	// ---------- Panneau 1 : uptime du bot ----------
	drawPanel(ctx, x1, y1, PW, PH);
	ctx.fillStyle = "#ffd23f";
	ctx.font = "bold 22px sans-serif";
	ctx.fillText("UPTIME DU BOT", x1 + 28, y1 + 42);
	ctx.fillRect(x1 + 28, y1 + 52, 100, 3);
	ctx.fillStyle = "#ffffff";
	ctx.font = "bold 36px sans-serif";
	ctx.fillText(formatTime(data.uptimeBot), x1 + 28, y1 + 108, PW - 56);
	drawBar(ctx, x1 + 28, y1 + 128, PW - 56, 18, (data.uptimeBot % 86400) / 86400, "#ffe066", "#ff9f1a");
	ctx.fillStyle = "#9fd3ff";
	ctx.font = "italic 19px sans-serif";
	ctx.fillText("Progression constante", x1 + 28, y1 + 178);

	// ---------- Panneau 2 : uptime du serveur ----------
	drawPanel(ctx, x2, y1, PW, PH);
	ctx.fillStyle = "#ffd23f";
	ctx.font = "bold 22px sans-serif";
	ctx.fillText("UPTIME DU SERVEUR", x2 + 28, y1 + 42);
	ctx.fillRect(x2 + 28, y1 + 52, 100, 3);
	ctx.fillStyle = "#ffffff";
	ctx.font = "bold 36px sans-serif";
	ctx.fillText(formatTime(data.uptimeServer), x2 + 28, y1 + 108, PW - 56);
	drawBar(ctx, x2 + 28, y1 + 128, PW - 56, 18, (data.uptimeServer % 86400) / 86400, "#6bd6ff", "#2b7bff");
	ctx.fillStyle = "#9fd3ff";
	ctx.font = "italic 19px sans-serif";
	ctx.fillText("Stabilité maximale", x2 + 28, y1 + 178);

	// ---------- Panneau 3 : ressources ----------
	drawPanel(ctx, x1, y2, PW, PH, "#6bd6ff");
	ctx.fillStyle = "#6bd6ff";
	ctx.font = "bold 22px sans-serif";
	ctx.fillText("RESSOURCES", x1 + 28, y2 + 42);
	ctx.fillRect(x1 + 28, y2 + 52, 100, 3);

	ctx.fillStyle = "#cfe3ff";
	ctx.font = "21px sans-serif";
	ctx.fillText(`CPU : ${data.cpu} GHz  •  ${data.cores} cœur(s)`, x1 + 28, y2 + 90, PW - 56);

	ctx.fillStyle = "#ffffff";
	ctx.font = "bold 26px sans-serif";
	ctx.fillText(`RAM : ${data.usedMem.toFixed(2)} / ${data.totalMem.toFixed(2)} GB`, x1 + 28, y2 + 128, PW - 56);
	drawBar(ctx, x1 + 28, y2 + 142, PW - 56, 16, data.usedMem / data.totalMem, "#6bd6ff", "#ff8a5c");
	ctx.fillStyle = "#9fd3ff";
	ctx.font = "italic 19px sans-serif";
	ctx.fillText(
		`${Math.round((data.usedMem / data.totalMem) * 100)} % utilisée  •  Bot : ${data.botMem.toFixed(0)} MB`,
		x1 + 28, y2 + 182, PW - 56
	);

	// ---------- Panneau 4 : heure ----------
	drawPanel(ctx, x2, y2, PW, PH);
	drawRasengan(ctx, x2 + PW - 95, y2 + PH / 2, 82, 0.9);
	ctx.fillStyle = "#ffd23f";
	ctx.font = "bold 22px sans-serif";
	ctx.fillText("HEURE", x2 + 28, y2 + 42);
	ctx.fillRect(x2 + 28, y2 + 52, 100, 3);
	ctx.fillStyle = "#ffffff";
	ctx.font = "bold 56px sans-serif";
	ctx.fillText(data.time, x2 + 28, y2 + 118, 280);
	ctx.fillStyle = "#cfe3ff";
	ctx.font = "21px sans-serif";
	ctx.fillText(data.date, x2 + 28, y2 + 155, 280);
	ctx.fillStyle = "#9fd3ff";
	ctx.font = "italic 18px sans-serif";
	ctx.fillText(data.tz, x2 + 28, y2 + 182, 280);

	// ---------- Pied de carte ----------
	const fy = H - 100;
	ctx.fillStyle = "rgba(255, 210, 63, 0.9)";
	ctx.fillRect(0, fy, W, 3);
	ctx.fillStyle = "#ffd23f";
	ctx.font = "italic 24px sans-serif";
	ctx.textAlign = "center";
	ctx.fillText("« Je suis l'Éclair Jaune de Konoha. »", W / 2, fy + 42);
	ctx.fillStyle = "#9fd3ff";
	ctx.font = "18px sans-serif";
	ctx.fillText("Éditeur : Camille Uchiha", W / 2, fy + 74);
	ctx.textAlign = "left";
	drawBolt(ctx, 70, fy + 12, 60, 1);
	drawBolt(ctx, W - 70, fy + 12, 60, -1);

	const cacheDir = path.join(__dirname, "cache");
	await fs.ensureDir(cacheDir);
	const file = path.join(cacheDir, `uptime_${Date.now()}.png`);
	await fs.writeFile(file, canvas.toBuffer("image/png"));
	return file;
}

/* ================================ COMMANDE ================================ */

module.exports = {
	config: {
		name: "uptime",
		aliases: ["upt", "up"],
		version: "5.0",
		author: "Camille 🩵",
		role: 0,
		countDown: 5,
		description: {
			fr: "Affiche le rapport système du bot (carte Minato)",
			en: "Shows the bot system report (Minato card)"
		},
		category: "system",
		guide: {
			fr: "{pn} : uptime du bot et du serveur, RAM, CPU et heure",
			en: "{pn}: bot and server uptime, RAM, CPU and time"
		}
	},

	onStart: async function ({ api, event, message }) {
		const send = (body, attachment) => new Promise(resolve => {
			const form = attachment ? { body, attachment } : body;
			api.sendMessage(form, event.threadID, () => resolve());
		});

		let file = null;
		try {
			const cpus = os.cpus() || [];
			const nowMoment = moment().tz(TIMEZONE);

			const data = {
				uptimeBot: process.uptime(),
				uptimeServer: os.uptime(),
				totalMem: os.totalmem() / (1024 ** 3),
				usedMem: (os.totalmem() - os.freemem()) / (1024 ** 3),
				botMem: process.memoryUsage().rss / (1024 ** 2),
				cpu: cpus[0] ? (cpus[0].speed / 1000).toFixed(2) : "?",
				cores: cpus.length || "?",
				time: nowMoment.format("HH:mm:ss"),
				date: nowMoment.locale("fr").format("DD MMMM YYYY"),
				tz: TIMEZONE
			};

			const caption =
				`⚡ [RAPPORT DU VILLAGE] ⚡\n\n` +
				`🟡 Bot : ${formatTime(data.uptimeBot)}\n` +
				`🔵 Serveur : ${formatTime(data.uptimeServer)}\n` +
				`🧠 CPU : ${data.cpu} GHz (${data.cores} cœur(s))\n` +
				`🧱 RAM : ${data.usedMem.toFixed(2)} / ${data.totalMem.toFixed(2)} GB\n` +
				`🕒 ${data.time}\n\n` +
				`🌀 « Je suis l'Éclair Jaune de Konoha. »`;

			try {
				file = await buildUptimeCard(data);
				await send(caption, fs.createReadStream(file));
			} catch (canvasError) {
				console.error("[uptime] Erreur carte Canvas :", canvasError);
				await send(caption);
			}
		} catch (err) {
			console.error("[uptime]", err);
			await send("⚠️ [ERREUR] Impossible de générer le rapport du village.");
		} finally {
			if (file) setTimeout(() => fs.remove(file).catch(() => {}), 15000);
		}
	}
};
