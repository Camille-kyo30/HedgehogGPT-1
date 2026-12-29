const cadre = t => "🎀 Mini bot 🎀\n━━━━━━━━━━\n" + t;

module.exports = {
  config: { name: "salut", aliases: ["slt", "hello", "coucou"], version: "1.0.0", author: "Camille Uchiha", countDown: 3, role: 0,
    description: { fr: "Mini bot te salue", en: "Mini bot te salue" }, category: "mini bot", guide: { en: "{pn}" } },
  onStart: async function ({ message, event, args, usersData }) {
    const nom = ((await usersData.getName(event.senderID)) || "toi").split(" ")[0];
    return message.reply(cadre(`Bonjour ${nom}. Je suppose que tu as besoin de quelque chose.`));
  }
};
