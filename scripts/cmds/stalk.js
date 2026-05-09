module.exports = {
  config: {
    name: "stalk",
    version: "1.0.0",
    author: "Camille",
    countDown: 5,
    role: 0,
    shortDescription: "Affiche les infos d'un utilisateur",
    category: "info",
    guide: "{pn} [@tag ou vide pour toi]"
  },

  onStart: async function ({ api, event, args }) {
    const { threadID, messageID, senderID, mentions } = event;

    // Si on tag quelqu'un, on prend son ID, sinon on prend l'ID de celui qui écrit
    const id = Object.keys(mentions).length > 0 ? Object.keys(mentions)[0] : (args[0] || senderID);

    try {
      const info = await api.getUserInfo(id);
      const user = info[id];

      const name = user.name;
      const gender = user.gender === 2 ? "Homme" : (user.gender === 1 ? "Femme" : "Inconnu");
      const url = `https://www.facebook.com/profile.php?id=${id}`;
      const avatar = `https://graph.facebook.com/${id}/picture?width=512&height=512&access_token=6628568379%7Cc1e620fa708a1d5696fb991c1bde5662`;

      const msg = `👤 𝑰𝑵𝑭𝑶𝑹𝑴𝑨𝑻𝑰𝑶𝑵𝑺 𝑼𝑪𝑯𝑰𝑯𝑨 👁️‍🗨️\n` +
                  `━━━━━━━━━━━━━\n` +
                  `🏮 𝐍𝐨𝐦 : ${name}\n` +
                  `🆔 𝐔𝐈𝐃 : ${id}\n` +
                  `🧬 𝐆𝐞𝐧𝐫𝐞 : ${gender}\n` +
                  `🔗 𝐋𝐢𝐞𝐧 : ${url}\n` +
                  `━━━━━━━━━━━━━\n` +
                  `🏌🏽‍♂️ 𝒅𝒆́𝒄𝒐𝒅𝒆́ 𝒑𝒂𝒓 𝑪𝒂𝒎𝒊𝒍𝒍𝒆`;

      return api.sendMessage({
        body: msg,
        attachment: await global.utils.getStreamFromURL(avatar)
      }, threadID, messageID);

    } catch (error) {
      return api.sendMessage("❌ Impossible de lire les données de cet utilisateur.", threadID, messageID);
    }
  }
};
