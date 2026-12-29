const cadre = t => "🎀 Mini bot 🎀\n━━━━━━━━━━\n" + t;
const pick = a => a[Math.floor(Math.random() * a.length)];
module.exports = {
  config: { name: "pileouface", aliases: ["pof"], version: "1.0.0", author: "Camille Uchiha", countDown: 3, role: 0,
    description: { fr: "Pile ou face", en: "Pile ou face" }, category: "mini bot", guide: { en: "{pn}" } },
  onStart: async function ({ message, event, args, usersData }) {
    const nom = ((await usersData.getName(event.senderID)) || "toi").split(" ")[0];
    return message.reply(cadre(`${nom}, c'est ${pick(["PILE","FACE"])}. Ne conteste pas le résultat.`));
  }
};
