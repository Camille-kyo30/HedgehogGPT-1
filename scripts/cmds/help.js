const minicard = require("../../func/minicard.js");
module.exports = {
  config: { name: "help", aliases: ["menu"], version: "1.0.0", author: "Camille Uchiha", countDown: 5, role: 0,
    description: { fr: "Menu Mini bot", en: "Mini bot menu" }, category: "mini bot", guide: { en: "{pn} [page | commande]" } },
  onStart: async function ({ message, event, args, usersData, threadsData }) {
    const { commands, aliases } = global.GoatBot;
    const prefix = global.utils.getPrefix(event.threadID);
    const nom = ((await usersData.getName(event.senderID)) || "toi").split(" ")[0];
    const desc = c => (typeof c.description === "object" ? c.description.fr || c.description.en : c.description) || c.shortDescription?.en || "Aucune description";
    const page0 = args[0];
    if (args[0] && isNaN(args[0])) {
      const key = args[0].toLowerCase();
      const cmd = commands.get(key) || commands.get(aliases.get(key));
      if (!cmd) return message.reply(`🎀 Mini bot 🎀\n${nom}, « ${key} » n'existe pas. Vérifie ton orthographe.`);
      return message.reply(`🎀 Mini bot 🎀\n━━━━━━━━━━\nCommande : ${prefix}${cmd.config.name}\nRôle : ${cmd.config.role || 0}\n${desc(cmd.config)}`);
    }
    const cats = {};
    for (const [name, c] of commands) (cats[(c.config.category || "autres").toLowerCase()] ||= []).push(name);
    const all = Object.keys(cats).sort();
    const parPage = 5;
    const total = Math.max(1, Math.ceil(all.length / parPage));
    return envoyer();

    async function envoyer() {
      const page = Math.min(total, Math.max(1, parseInt(page0, 10) || 1));
      const lines = all.slice((page - 1) * parPage, page * parPage)
        .flatMap(cat => [`[ ${cat.toUpperCase()} ]`, cats[cat].sort().join(" · "), ""]);
      const pied = `Page ${page}/${total} : ${prefix}help <page> ou ${prefix}help <commande>`;
      const card = await minicard({
        title: "Menu des commandes", subtitle: `${nom}, lis attentivement. ${commands.size} commandes.`,
        lines: [...lines, pied], avatarUrl: await usersData.getAvatarUrl(event.senderID).catch(() => null)
      });
      if (card) return message.reply({ body: `🎀 Mini bot 🎀\n${pied}`, attachment: card });
      return message.reply(`🎀 Mini bot 🎀\n━━━━━━━━━━\n${lines.join("\n")}\n${pied}`);
    }
  }
};
