// Cartes canvas « Mini bot ». Renvoie null si canvas est indisponible (réponse texte à la place).
const fs = require("fs-extra");
const path = require("path");

const clean = t => String(t ?? "").normalize("NFKC").replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, "").trim();

function wrap(ctx, text, max) {
	const out = [];
	for (const raw of String(text).split("\n")) {
		let line = "";
		for (const word of clean(raw).split(/\s+/)) {
			const test = line ? line + " " + word : word;
			if (ctx.measureText(test).width <= max || !line) line = test;
			else { out.push(line); line = word; }
		}
		out.push(line);
	}
	return out;
}

module.exports = async function minicard({ title, subtitle = "", lines = [], avatarUrl }) {
	try {
		const { createCanvas, loadImage } = require("canvas");
		const W = 900;
		const probe = createCanvas(W, 10).getContext("2d");
		probe.font = "28px sans-serif";
		const rows = lines.flatMap(l => wrap(probe, l, W - 120));
		const H = 270 + rows.length * 42;
		const canvas = createCanvas(W, H);
		const ctx = canvas.getContext("2d");
		const bg = ctx.createLinearGradient(0, 0, W, H);
		bg.addColorStop(0, "#14101a");
		bg.addColorStop(1, "#4a1024");
		ctx.fillStyle = bg;
		ctx.fillRect(0, 0, W, H);
		ctx.strokeStyle = "#e8b4bc";
		ctx.lineWidth = 3;
		ctx.strokeRect(18, 18, W - 36, H - 36);

		let x = 60;
		if (avatarUrl) {
			try {
				const img = await loadImage(avatarUrl);
				ctx.save();
				ctx.beginPath();
				ctx.arc(115, 115, 60, 0, Math.PI * 2);
				ctx.clip();
				ctx.drawImage(img, 55, 55, 120, 120);
				ctx.restore();
				x = 200;
			}
			catch (e) { /* avatar indisponible */ }
		}
		ctx.fillStyle = "#e8b4bc";
		ctx.font = "bold 24px sans-serif";
		ctx.fillText("MINI BOT", x, 75);
		ctx.fillStyle = "#ffffff";
		ctx.font = "bold 44px sans-serif";
		ctx.fillText(clean(title), x, 125, W - x - 50);
		ctx.fillStyle = "#c9b8c0";
		ctx.font = "26px sans-serif";
		ctx.fillText(clean(subtitle), x, 165, W - x - 50);
		ctx.fillRect(60, 200, W - 120, 2);
		ctx.fillStyle = "#ffffff";
		ctx.font = "28px sans-serif";
		rows.forEach((row, i) => ctx.fillText(row, 60, 250 + i * 42));

		const dir = path.join(process.cwd(), "scripts", "cmds", "tmp");
		await fs.ensureDir(dir);
		const file = path.join(dir, `minicard_${Date.now()}_${Math.floor(Math.random() * 1e6)}.png`);
		await fs.writeFile(file, canvas.toBuffer("image/png"));
		const stream = fs.createReadStream(file);
		stream.once("close", () => fs.remove(file).catch(() => {}));
		return stream;
	}
	catch (e) {
		console.error("[minicard]", e.message);
		return null;
	}
};
