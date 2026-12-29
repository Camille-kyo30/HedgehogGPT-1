const minicard = require("../../func/minicard.js");
const cadre = t => "🎀 Mini bot 🎀\n━━━━━━━━━━\n" + t;

module.exports = {
  config: { name: "uptime", aliases: ["upt", "up"], version: "1.0.0", author: "Camille Uchiha", countDown: 3, role: 0,
    description: { fr: "Temps de fonctionnement du bot", en: "Temps de fonctionnement du bot" }, category: "mini bot", guide: { en: "{pn}" } },
  onStart: async function ({ message, event, args, usersData }) {
    const nom = ((await usersData.getName(event.senderID)) || "toi").split(" ")[0];
    const s = Math.floor(process.uptime());
    const lines = [
      `Durée : ${Math.floor(s/86400)} j ${Math.floor(s%86400/3600)} h ${Math.floor(s%3600/60)} min`,
      `RAM : ${(process.memoryUsage().rss/1048576).toFixed(0)} Mo`,
      `Commandes : ${global.GoatBot.commands.size}`,
      "Je ne me repose pas, moi."
    ];
    const card = await minicard({ title: "Uptime", subtitle: nom, lines, avatarUrl: await usersData.getAvatarUrl(event.senderID).catch(() => null) });
    return message.reply(card ? { body: cadre(`${nom}, voici mon état.`), attachment: card } : cadre(lines.join("\n")));
  }
};
