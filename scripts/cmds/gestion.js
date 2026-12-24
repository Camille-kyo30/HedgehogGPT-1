module.exports = {
  config: {
    name: "gestion",
    version: "1.0",
    author: "Camille Uchiha",
    countDown: 5,
    role: 2,
    shortDescription: { fr: "Lister ou quitter les groupes du bot" },
    category: "administration",
    guide: { fr: "{pn} liste\n{pn} quitter <numéro>" }
  },

  onStart: async function ({ api, message, args, threadsData }) {
    const botID = api.getCurrentUserID();
    const groupes = (await threadsData.getAll())
      .filter((t) => t.isGroup && t.members?.some((m) => m.userID == botID && m.inGroup))
      .sort((a, b) => String(a.threadID).localeCompare(String(b.threadID)));

    const action = (args[0] || "").toLowerCase();

    if (action === "liste") {
      if (!groupes.length) return message.reply("Aucun groupe trouvé.");
      const liste = groupes
        .map((g, i) => `${i + 1}. ${g.threadName || "Sans nom"}\nID : ${g.threadID}`)
        .join("\n\n");
      return message.reply(`📋 GROUPES (${groupes.length})\n\n${liste}`);
    }

    if (action === "quitter") {
      const groupe = groupes[Number(args[1]) - 1];
      if (!groupe) return message.reply("Numéro invalide. Tape d'abord : gestion liste");

      try {
        await message.reply(`👋 Je quitte le groupe : ${groupe.threadName || groupe.threadID}`);
        await api.removeUserFromGroup(botID, groupe.threadID);
      } catch (e) {
        console.error(e);
        return message.reply("❌ Impossible de quitter ce groupe.");
      }
      return;
    }

    return message.reply("Utilise : gestion liste ou gestion quitter <numéro>");
  }
};
