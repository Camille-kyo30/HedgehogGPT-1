module.exports = {
	// Tu peux modifier la langue ici ou directement dans les fichiers de commande
	autoUpdateThreadInfo: {},
	checkwarn: {
		text: {
			warn: "🎀 Mini bot 🎀\n🥺 %1 a déjà reçu 3 avertissements et a été banni du groupe\n- Nom : %1\n- UID : %2\n- Pour le débannir, tapez \"%3warn unban <uid>\" (uid = l'UID de la personne à débannir)",
			needPermission: "🎀 Mini bot 🎀\n⚠️ J'ai besoin des droits admin pour expulser les membres bannis 🥺"
		}
	},
	leave: {
		text: {
			session1: "matinée",
			session2: "journée",
			session3: "après-midi",
			session4: "soirée",
			leaveType1: "a quitté le groupe",
			leaveType2: "a été retiré(e) du groupe"
		}
	},
	logsbot: {
		text: {
			title: "====== 🎀 Journal de Mini bot 🎀 ======",
			added: "\n✅\nÉvénement : le bot a été ajouté à un nouveau groupe\n- Ajouté par : %1",
			kicked: "\n❌\nÉvénement : le bot a été expulsé\n- Expulsé par : %1",
			footer: "\n- ID utilisateur : %1\n- Groupe : %2\n- ID du groupe : %3\n- Heure : %4"
		}
	},
	onEvent: {},
	welcome: {
		text: {
			session1: "matinée",
			session2: "journée",
			session3: "après-midi",
			session4: "soirée",
			welcomeMessage: "🎀 Mini bot 🎀\nCoucou ! Merci de m'avoir invitée dans le groupe 💕\nMon préfixe : %1\nPour voir mes commandes, tape : %1help",
			multiple1: "toi",
			multiple2: "vous"
		}
	}
};
