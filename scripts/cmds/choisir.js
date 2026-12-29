const cadre = t => "🎀 Mini bot 🎀\n━━━━━━━━━━\n" + t;
const pick = a => a[Math.floor(Math.random() * a.length)];
module.exports = {
  config: { name: "choisir", aliases: ["choix"], version: "1.0.0", author: "Camille Uchiha", countDown: 3, role: 0,
    description: { fr: "Choisit entre plusieurs options", en: "Choisit entre plusieurs options" }, category: "mini bot", guide: { en: "{pn}" } },
  onStart: async function ({ message, event, args, usersData }) {
    const nom = ((await usersData.getName(event.senderID)) || "toi").split(" ")[0];
    const options = args.join(" ").split("|").map(s => s.trim()).filter(Boolean);
    if (options.length < 2) return message.reply(cadre(`${nom}, donne au moins deux options séparées par « | ».`));
    return message.reply(cadre(`Puisque tu n'arrives pas à décider : ${pick(options)}.`));
  }
};
