const fs = require("fs-extra");
const path = require("path");
const { createCanvas } = require("canvas");

const DATA_KEY = "noprefix";
const MAX_DISPLAY = 12;

function drawKunai(ctx, x, y) {
	ctx.save();
	ctx.translate(x, y);
	ctx.rotate(Math.PI / 4);
	ctx.strokeStyle = "#ffd23f";
	ctx.fillStyle = "#0b1d3a";
	ctx.lineWidth = 4;
	ctx.beginPath();
	ctx.moveTo(0, -50);
	ctx.lineTo(12, -8);
	ctx.lineTo(0, 15);
	ctx.lineTo(-12, -8);
	ctx.closePath();
	ctx.fill();
	ctx.stroke();
	ctx.fillRect(-4, 15, 8, 35);
	ctx.strokeRect(-4, 15, 8, 35);
	ctx.restore();
}

function drawLeaf(ctx, x, y) {
	ctx.save();
	ctx.strokeStyle = "#0b1d3a";
	ctx.lineWidth = 4;
	ctx.beginPath();
	for (let t = 0; t < Math.PI * 4; t += 0.08) {
		const r = (t / (Math.PI * 4)) * 27;
		const px = x + Math.cos(t) * r;
		const py = y + Math.sin(t) * r;
		t === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
	}
	ctx.stroke();
	ctx.beginPath();
	ctx.moveTo(x + 25, y - 7);
	ctx.lineTo(x + 43, y - 27);
	ctx.lineTo(x + 22, y - 24);
	ctx.closePath();
	ctx.fillStyle = "#0b1d3a";
	ctx.fill();
	ctx.restore();
}

async function replyMinato(message, title, text, users = []) {
	let file;
	try {
		const canvas = createCanvas(900, 330);
		const ctx = canvas.getContext("2d");
		const bg = ctx.createLinearGradient(0, 0, 900, 330);
		bg.addColorStop(0, "#09172e");
		bg.addColorStop(1, "#1d3f7a");
		ctx.fillStyle = bg;
		ctx.fillRect(0, 0, 900, 330);
		const glow = ctx.createRadialGradient(780, 40, 10, 780, 40, 300);
		glow.addColorStop(0, "rgba(80,170,255,0.28)");
		glow.addColorStop(1, "rgba(80,170,255,0)");
		ctx.fillStyle = glow;
		ctx.fillRect(0, 0, 900, 330);
		const header = ctx.createLinearGradient(0, 0, 900, 0);
		header.addColorStop(0, "#ffe066");
		header.addColorStop(1, "#ff9f1a");
		ctx.fillStyle = header;
		ctx.fillRect(0, 0, 900, 92);
		ctx.fillStyle = "#0b1d3a";
		ctx.fillRect(0, 92, 900, 5);
		drawLeaf(ctx, 55, 48);
		ctx.fillStyle = "#0b1d3a";
		ctx.font = "bold 34px sans-serif";
		ctx.fillText(title.toUpperCase(), 115, 58, 640);
		drawKunai(ctx, 835, 48);
		ctx.fillStyle = "rgba(8,20,48,0.72)";
		ctx.fillRect(35, 115, 830, 165);
		ctx.strokeStyle = "#ffd23f";
		ctx.lineWidth = 2;
		ctx.strokeRect(35, 115, 830, 165);
		ctx.fillStyle = "#ffffff";
		ctx.font = "23px sans-serif";
		const lines = String(text).split("\n");
		lines.slice(0, 5).forEach((line, index) => ctx.fillText(line, 65, 158 + index * 34, 770));
		if (users.length) {
			ctx.fillStyle = "#9fd3ff";
			ctx.font = "18px sans-serif";
			ctx.fillText(`Shinobi autorisés : ${users.length}`, 65, 260);
		}
		ctx.fillStyle = "#ffd23f";
		ctx.font = "italic 18px sans-serif";
		ctx.fillText("Minato — l'Éclair Jaune de Konoha", 65, 310);
		const cacheDir = path.join(__dirname, "cache");
		await fs.ensureDir(cacheDir);
		file = path.join(cacheDir, `noprefix_${Date.now()}.png`);
		await fs.writeFile(file, canvas.toBuffer("image/png"));
		return await message.reply({ body: text, attachment: fs.createReadStream(file) });
	}
	catch (error) {
		console.error("[noprefix] Erreur de génération de la carte Minato :", error);
		return message.reply(text);
	}
	finally {
		if (file)
			setTimeout(() => fs.remove(file).catch(() => {}), 15000);
	}
}

function getTargetRole(command, threadData, commandName) {
	const configuredRole = command.config.role;
	let roleConfig = typeof configuredRole === "number" ? { onStart: configuredRole } : { ...(configuredRole || {}) };
	if (threadData?.data?.setRole?.[commandName] !== undefined)
		roleConfig.onStart = threadData.data.setRole[commandName];
	return Number(roleConfig.onStart ?? 0);
}

module.exports = {
	config: {
		name: "noprefix",
		version: "1.0",
		author: "Camille Uchiha",
		countDown: 5,
		role: { onStart: 2, onChat: 0 },
		description: { fr: "Autorise ou retire des utilisateurs pour lancer les commandes sans préfixe." },
		category: "owner",
		guide: {
			en: "{pn} add <@mention | UID | réponse> : autorise un utilisateur\n{pn} remove <@mention | UID> : retire l'autorisation\n{pn} list : affiche les utilisateurs autorisés\nLes utilisateurs autorisés peuvent ensuite écrire directement le nom d'une commande."
		}
	},

	onStart: async function ({ args, event, message, globalData, usersData }) {
		const action = (args[0] || "").toLowerCase();
		const current = (await globalData.get(DATA_KEY, "data", []) || []).map(String);
		let ids = [];
		if (Object.keys(event.mentions || {}).length)
			ids = Object.keys(event.mentions);
		else if (event.messageReply && ["add", "remove", "-a", "-r"].includes(action))
			ids = [event.messageReply.senderID];
		else
			ids = args.slice(1).filter(value => /^\d+$/.test(value));
		ids = [...new Set(ids.map(String))];

		if (["add", "-a"].includes(action)) {
			if (!ids.length)
				return replyMinato(message, "AUCUNE CIBLE", "Tague un shinobi, réponds à son message ou indique son UID.");
			const added = ids.filter(id => !current.includes(id));
			const already = ids.filter(id => current.includes(id));
			await globalData.set(DATA_KEY, [...current, ...added], "data");
			const labels = await Promise.all(added.map(async id => `${(await usersData.getName(id).catch(() => null)) || "Shinobi"} (${id})`));
			const text = `${added.length ? `⚡ Autorisation accordée :\n${labels.join("\n")}` : "Aucun nouvel utilisateur ajouté."}${already.length ? `\n🍃 Déjà autorisé : ${already.join(", ")}` : ""}`;
			return replyMinato(message, "ACCÈS SANS PRÉFIXE", text, [...current, ...added]);
		}

		if (["remove", "-r"].includes(action)) {
			if (!ids.length)
				return replyMinato(message, "CIBLE INTROUVABLE", "Indique l'UID ou mentionne l'utilisateur à retirer.");
			const removed = ids.filter(id => current.includes(id));
			const remaining = current.filter(id => !ids.includes(id));
			await globalData.set(DATA_KEY, remaining, "data");
			return replyMinato(message, "ACCÈS RÉVOQUÉ", removed.length ? `🍃 Autorisation retirée pour : ${removed.join(", ")}` : "Ces utilisateurs n'étaient pas dans la liste.", remaining);
		}

		if (["list", "-l"].includes(action)) {
			const names = await Promise.all(current.slice(0, MAX_DISPLAY).map(async id => `${(await usersData.getName(id).catch(() => null)) || "Shinobi"} (${id})`));
			return replyMinato(message, "SHINOBIS AUTORISÉS", names.length ? names.join("\n") : "Aucun utilisateur n'est autorisé pour le moment.", current);
		}

		return message.SyntaxError();
	},

	// Le hook onChat permet de traiter uniquement les messages sans préfixe
	// des utilisateurs explicitement autorisés, sans modifier le handler global.
	onChat: async function (context) {
		const { event, message, globalData, threadsData, role, prefix } = context;
		const body = typeof event.body === "string" ? event.body.trim() : "";
		if (!body || body.startsWith(prefix))
			return;
		const allowed = (await globalData.get(DATA_KEY, "data", []) || []).map(String);
		const senderID = String(event.userID || event.senderID || event.author || "");
		if (!allowed.includes(senderID))
			return;

		const args = body.split(/\s+/);
		const requestedName = (args.shift() || "").toLowerCase();
		const { GoatBot } = global;
		let command = GoatBot.commands.get(requestedName) || GoatBot.commands.get(GoatBot.aliases.get(requestedName));
		const threadData = await threadsData.get(event.threadID).catch(() => null);
		for (const name in (threadData?.data?.aliases || {})) {
			if ((threadData.data.aliases[name] || []).includes(requestedName)) {
				command = GoatBot.commands.get(name);
				break;
			}
		}
		// Les conversations ordinaires restent intactes : seul un nom de commande valide est intercepté.
		if (!command || typeof command.onStart !== "function")
			return;
		const commandName = command.config.name;
		const requiredRole = getTargetRole(command, threadData, commandName);
		if (requiredRole > role)
			return message.reply(`⛔ Tu n'as pas le rang requis pour utiliser « ${commandName} ».`);

		// Respecte aussi les protections globales et de groupe avant l'appel direct.
		if (GoatBot.config.adminOnly?.enable && !(GoatBot.config.adminBot || []).map(String).includes(senderID))
			return;
		const user = await context.usersData.get(senderID).catch(() => null);
		if (user?.banned?.status)
			return;
		if (threadData?.banned?.status || (threadData?.data?.onlyAdminBox && !(threadData.adminIDs || []).map(String).includes(senderID)))
			return;

		const langCode = threadData?.data?.lang || GoatBot.config.language || "en";
		const getLang = (key, ...values) => {
			let text = command.langs?.[langCode]?.[key] || command.langs?.en?.[key] || "";
			for (let index = values.length - 1; index >= 0; index--)
				text = text.replace(new RegExp(`%${index + 1}`, "g"), values[index]);
			return text;
		};
		message.SyntaxError = async () => message.reply(`⚡ Syntaxe : ${prefix}${commandName}`);
		return async () => command.onStart({
			...context,
			args,
			commandName,
			getLang,
			role,
			prefix,
			removeCommandNameFromBody: body_ => String(body_ || "").trim()
		});
	}
};
