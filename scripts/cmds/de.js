const cadre = t => "🎀 Mini bot 🎀\n━━━━━━━━━━\n" + t;

module.exports = {
  config: { name: "de", aliases: ["dice"], version: "1.0.0", author: "Camille Uchiha", countDown: 3, role: 0,
    description: { fr: "Lance un dé", en: "Lance un dé" }, category: "mini bot", guide: { en: "{pn}" } },
  onStart: async function ({ message, event, args, usersData }) {
    const nom = ((await usersData.getName(event.senderID)) || "toi").split(" ")[0];
    return message.reply(cadre(`${nom}, tu obtiens ${1 + Math.floor(Math.random() * 6)} 🎲. Ce n'est que du hasard.`));
  }
};
