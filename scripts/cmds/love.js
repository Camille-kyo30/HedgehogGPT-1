const cadre = t => "🎀 Mini bot 🎀\n━━━━━━━━━━\n" + t;

module.exports = {
  config: { name: "love", aliases: ["amour"], version: "1.0.0", author: "Camille Uchiha", countDown: 3, role: 0,
    description: { fr: "Compatibilité (pour rire)", en: "Compatibilité (pour rire)" }, category: "mini bot", guide: { en: "{pn}" } },
  onStart: async function ({ message, event, args, usersData }) {
    const nom = ((await usersData.getName(event.senderID)) || "toi").split(" ")[0];
    const autre = args.join(" ").trim();
    if (!autre) return message.reply(cadre(`${nom}, avec qui ? Précise un prénom.`));
    return message.reply(cadre(`${nom} 💞 ${autre} : ${Math.floor(Math.random() * 101)} %\nNe prends pas ce chiffre trop au sérieux.`));
  }
};
