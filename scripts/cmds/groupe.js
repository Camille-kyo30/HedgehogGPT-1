module.exports = {
  config: {
    name: "groupe",
    version: "1.0",
    author: "Camille Uchiha",
    countDown: 5,
    role: 0,
    shortDescription: { fr: "Infos, règles et réglages du groupe" },
    category: "groupe",
    guide: { fr: "{pn} infos\n{pn} regles\n{pn} setregles <texte>\n{pn} nom <nom>\n{pn} emoji <emoji>" }
  },

  onStart: async function ({ api, message, event, args, threadsData }) {
    const { threadID, senderID } = event;
    const action = (args[0] || "").toLowerCase();
    const texte = args.slice(1).join(" ");

    try {
      const info = await api.getThreadInfo(threadID);
      if (!info.isGroup) return message.reply("Cette commande marche seulement dans un groupe.");

      const admins = info.adminIDs.map((a) => String(a.id || a));
      const autorise =
        admins.includes(String(senderID)) ||
        global.GoatBot.config.adminBot.includes(String(senderID));

      if (action === "infos") {
        return message.reply(
          `👥 ${info.threadName || "Sans nom"}\n\n` +
          `Membres : ${info.participantIDs.length}\n` +
          `Admins : ${admins.length}\n` +
          `ID : ${threadID}`
        );
      }

      if (action === "regles") {
        const regles = await threadsData.get(threadID, "data.regles");
        return message.reply(regles ? `📜 RÈGLES\n\n${regles}` : "Aucune règle définie.");
      }

      if (["setregles", "nom", "emoji"].includes(action)) {
        if (!autorise) return message.reply("⛔ Réservé aux admins du groupe.");
        if (!texte) return message.reply("Ajoute la nouvelle valeur après la commande.");

        if (action === "setregles") await threadsData.set(threadID, texte, "data.regles");
        if (action === "nom") await api.setTitle(texte, threadID);
        if (action === "emoji") await api.changeThreadEmoji(texte, threadID);

        return message.reply("✅ Modification envoyée.");
      }

      return message.reply("Utilise : groupe infos, regles, setregles, nom ou emoji");
    } catch (e) {
      console.error(e);
      return message.reply("❌ Une erreur est survenue.");
    }
  }
};
