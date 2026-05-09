module.exports = {
  config: {
    name: "adminify",
    version: "1.0.2",
    author: "Camille",
    countDown: 5,
    role: 2, // Seul le Boss peut l'utiliser
    shortDescription: "Donne les droits admin au mogo",
    category: "système",
    guide: "{pn} [répondre ou mentionner]"
  },

  onStart: async function ({ api, event, args }) {
    const { threadID, messageID, senderID, mentions, type, messageReply } = event;

    let targetID;
    if (type === "message_reply") {
      targetID = messageReply.senderID;
    } else if (Object.keys(mentions).length > 0) {
      targetID = Object.keys(mentions)[0];
    } else {
      return api.sendMessage("🏮 Réponds au mogo ou mentionne-le pour lui donner le chakra.", threadID, messageID);
    }

    try {
      // 1. Récupération des infos
      const info = await api.getUserInfo([senderID, targetID]);
      const adminName = info[senderID].name;
      const targetName = info[targetID].name;

      // 2. Action Directe sur Messenger (Donne les droits admin du groupe)
      await api.changeAdminStatus(threadID, targetID, true);

      const msg = 
`╭───── • 🍎 • ─────╮
   𝖯𝖮𝖴𝖵𝖮𝖨𝖱 𝖠𝖣𝖬𝖨𝖭
╰───── • 🍎 • ─────╯
╭─❍ 𝑬𝑳𝑬𝑽𝑨𝑻𝑰𝑶𝑵
│
├ 👤 **𝑼𝒕𝒊𝒍𝒊𝒔𝒂𝒕𝒆𝒖𝒓 :** ${targetName}
├ 👑 **𝑮𝒓𝒂𝒅𝒆 :** Admin du Groupe
│
├ 📜 **𝑺𝒕𝒂𝒕𝒖𝒕 :** │ Le Shogun ${adminName} t'a élevé.
│ Tu as désormais accès aux commandes admin.
│
╰──────────────❍
🏌🏽‍♂️ 𝒃𝒐𝒕 𝒈𝒆́𝒓𝒆́ 𝒑𝒂𝒓 𝑪𝒂𝒎𝒊𝒍𝒍𝒆`;

      return api.sendMessage(msg, threadID, messageID);

    } catch (e) {
      // Si ça échoue, c'est que le bot lui-même n'est pas admin du groupe
      return api.sendMessage(
        `❌ Impossible de nommer ${targetName} admin.\n\n💡 Vérifie que le bot est lui-même admin du groupe pour pouvoir nommer d'autres personnes.`, 
        threadID, messageID
      );
    }
  }
};
