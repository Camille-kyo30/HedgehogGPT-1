const axios = require('axios');

module.exports = {
  config: {
    name: "animé",
    version: "2.2.0",
    author: "Camille",
    countDown: 5,
    role: 0,
    shortDescription: "Analyse un animé en français avec le Sharingan",
    category: "otaku",
    guide: "{pn} [nom de l'animé]"
  },

  onStart: async function ({ api, event, args }) {
    const { threadID, messageID } = event;
    const query = args.join(" ");

    if (!query) return api.sendMessage("👁️‍🗨️ Pose ton regard sur un nom d'animé pour que mon Sharingan l'analyse...", threadID, messageID);

    try {
      api.sendMessage("✨ Analyse des cellules de l'animé... 👁️", threadID, messageID);

      const res = await axios.get(`https://api.jikan.moe/v4/anime?q=${encodeURIComponent(query)}&limit=1`);
      const data = res.data.data[0];

      if (!data) return api.sendMessage("❌ Mon Sharingan ne trouve aucune trace de cet animé.", threadID, messageID);

      // Fonction de traduction simplifiée via API gratuite (sans bug de console)
      const translateText = async (text) => {
        try {
          const tRes = await axios.get(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=fr&dt=t&q=${encodeURIComponent(text)}`);
          return tRes.data[0].map(item => item[0]).join("");
        } catch {
          return text; // Retourne le texte original si la traduction échoue
        }
      };

      const title = data.title;
      const score = data.score || "??";
      const episodes = data.episodes || "En cours";
      const genres = data.genres.map(g => g.name).join(", ");
      
      // On traduit le synopsis et le statut
      const synopsisFr = await translateText(data.synopsis || "Aucune donnée mémorisée.");
      const statusFr = await translateText(data.status);

      const msg = `🔥 𝑼𝑪𝑯𝑰𝑯𝑨 𝑰𝑵𝑻𝑬𝑳 👁️‍🗨️\n` +
                  `━━━━━━━━━━━━━\n` +
                  `🏮 𝐍𝐨𝐦 : ${title}\n` +
                  `⭐ 𝐏𝐮𝐢𝐬𝐬𝐚𝐧𝐜𝐞 : ${score}/10\n` +
                  `🎞️ 𝐄́𝐩𝐢𝐬𝐨𝐝𝐞𝐬 : ${episodes}\n` +
                  `🧬 𝐆𝐞𝐧𝐫𝐞𝐬 : ${genres}\n` +
                  `📡 𝐒𝐭𝐚𝐭𝐮𝐭 : ${statusFr}\n` +
                  `━━━━━━━━━━━━━\n` +
                  `👁️ 𝐀𝐧𝐚𝐥𝐲𝐬𝐞 𝐝𝐮 𝐒𝐡𝐚𝐫𝐢𝐧𝐠𝐚𝐧 :\n${synopsisFr.substring(0, 500)}...\n` +
                  `━━━━━━━━━━━━━\n` +
                  `🏌🏽‍♂️ 𝒄𝒐𝒅𝒆́ 𝒑𝒂𝒓 𝑪𝒂𝒎𝒊𝒍𝒍𝒆`;

      return api.sendMessage({
        body: msg,
        attachment: await global.utils.getStreamFromURL(data.images.jpg.large_image_url)
      }, threadID, messageID);

    } catch (error) {
      console.error(error);
      return api.sendMessage("⚠️ Le Sharingan est épuisé (Erreur technique).", threadID, messageID);
    }
  }
};
