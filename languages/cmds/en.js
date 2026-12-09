module.exports = {
	// Tu peux modifier la langue ici ou directement dans les fichiers de commande
	onlyadminbox: {
		description: "Activer/désactiver le mode où seuls les administrateurs peuvent utiliser le bot dans le groupe",
		guide: "   {pn} [on | off]",
		text: {
			turnedOn: "⚡ | Mode Jōnin activé : seuls les administrateurs peuvent utiliser le bot.",
			turnedOff: "🍃 | Mode Konoha ouvert : tout le monde peut utiliser le bot.",
			syntaxError: "⚠️ | Utilise la bonne vitesse : {pn} on ou {pn} off."
		}
	},
	adduser: {
		description: "Ajouter un membre dans le groupe",
		guide: "   {pn} [lien profil | uid]",
		text: {
			alreadyInGroup: "⚠️ | Ce ninja est déjà présent dans le groupe.",
			successAdd: "✅ | %1 membre(s) ajouté(s) à l'équipe.",
			failedAdd: "❌ | Impossible d'ajouter %1 membre(s).",
			approve: "⏳ | %1 membre(s) placé(s) en attente d'approbation.",
			invalidLink: "⚠️ | Ce lien Facebook semble incorrect.",
			cannotGetUid: "❌ | Impossible d'obtenir l'UID de ce membre.",
			linkNotExist: "⚠️ | Ce lien de profil n'existe pas.",
			cannotAddUser: "🚫 | Ajout impossible : utilisateur bloqué ou requête privée."
		}
	},
	admin: {
		description: "Ajouter, retirer ou lister les administrateurs du bot",
		guide: "   {pn} [add | -a] <uid> : Ajouter un administrateur\n\t  {pn} [remove | -r] <uid> : Retirer un administrateur\n\t  {pn} [list | -l] : Voir les administrateurs",
		text: {
			added: "✅ | Rang Jōnin accordé à %1 membre(s) :\n%2",
			alreadyAdmin: "\n⚠️ | Ces %1 membre(s) possèdent déjà le rang Jōnin :\n%2",
			missingIdAdd: "⚠️ | Indique l'ID ou identifie un membre à promouvoir.",
			removed: "✅ | Rang Jōnin retiré à %1 membre(s) :\n%2",
			notAdmin: "⚠️ | Ces %1 membre(s) ne sont pas administrateurs :\n%2",
			missingIdRemove: "⚠️ | Indique l'ID ou identifie le membre à rétrograder.",
			listAdmin: "🍥 | Conseil des Jōnin :\n%1"
		}
	},
	adminonly: {
		description: "Activer/désactiver l'utilisation du bot uniquement pour les administrateurs",
		guide: "{pn} [on | off]",
		text: {
			turnedOn: "⚡ | Seuls les administrateurs peuvent désormais me commander.",
			turnedOff: "🔓 | Le bot est ouvert à tous les ninjas.",
			syntaxError: "⚠️ | Utilise : {pn} on ou {pn} off."
		}
	},
	all: {
		description: "Mentionner tous les membres du groupe",
		guide: "{pn} [message | vide]"
	},
	anime: {
		description: "Envoyer une image d'anime aléatoire",
		guide: "{pn} <endpoint>\n   Endpoints : neko, kitsune, hug, pat, waifu, cry, kiss, slap, smug, punch",
		text: {
			loading: "⚡ | J'appelle l'image à la vitesse de l'éclair...",
			error: "❌ | L'invocation a échoué. Réessaie bientôt."
		}
	},
	antichangeinfobox: {
		description: "Empêcher les modifications non autorisées des informations du groupe",
		guide: "   {pn} avt [on | off] : verrouiller l'avatar\n   {pn} name [on | off] : verrouiller le nom\n   {pn} theme [on | off] : verrouiller le thème\n   {pn} emoji [on | off] : verrouiller l'emoji",
		text: {
			antiChangeAvatarOn: "🔒 | Avatar du groupe verrouillé.",
			antiChangeAvatarOff: "🔓 | Avatar du groupe déverrouillé.",
			missingAvt: "⚠️ | Aucun avatar n'est défini pour ce groupe.",
			antiChangeNameOn: "🔒 | Nom du groupe verrouillé.",
			antiChangeNameOff: "🔓 | Nom du groupe déverrouillé.",
			antiChangeThemeOn: "🔒 | Thème du groupe verrouillé.",
			antiChangeThemeOff: "🔓 | Thème du groupe déverrouillé.",
			antiChangeEmojiOn: "🔒 | Emoji du groupe verrouillé.",
			antiChangeEmojiOff: "🔓 | Emoji du groupe déverrouillé.",
			antiChangeAvatarAlreadyOn: "⚠️ | Le verrouillage de l'avatar est déjà actif.",
			antiChangeNameAlreadyOn: "⚠️ | Le verrouillage du nom est déjà actif.",
			antiChangeThemeAlreadyOn: "⚠️ | Le verrouillage du thème est déjà actif.",
			antiChangeEmojiAlreadyOn: "⚠️ | Le verrouillage de l'emoji est déjà actif."
		}
	},
	appstore: {
		description: "Rechercher une application sur l'App Store",
		text: {
			missingKeyword: "⚠️ | Indique le nom de l'application recherchée.",
			noResult: "❌ | Aucun résultat trouvé pour '%1' sur l'App Store."
		}
	},
	autosetname: {
		description: "Changer automatiquement le surnom des nouveaux membres",
		guide: "   {pn} set <surnom> : configurer le format (ex : {userName} ⚡)\n   {pn} [on | off] : activer/désactiver\n   {pn} [view | info] : afficher la configuration",
		text: {
			missingConfig: "⚠️ | Indique le format du surnom souhaité.",
			configSuccess: "✅ | Configuration enregistrée avec succès.",
			currentConfig: "📜 | Configuration actuelle :\n%1",
			notSetConfig: "❌ | Aucune configuration trouvée pour ce groupe.",
			syntaxError: "⚠️ | Utilise uniquement '{pn} on' ou '{pn} off'.",
			turnOnSuccess: "⚡ | Attribution automatique des surnoms activée.",
			turnOffSuccess: "🍃 | Attribution automatique des surnoms désactivée.",
			error: "❌ | Erreur : désactive le lien d'invitation du groupe puis réessaie."
		}
	},
	avatar: {
		description: "Créer un avatar animé avec une signature",
		guide: "{p}{n} <id/nom> | <texte> | <signature> | <couleur/hex>\n{p}{n} help : afficher l'aide",
		text: {
			initImage: "🎨 | Invocation de ton avatar en cours...",
			invalidCharacter: "⚠️ | %1 personnages disponibles. Indique un ID valide.",
			notFoundCharacter: "❌ | Aucun personnage nommé '%1' n'a été trouvé.",
			errorGetCharacter: "❌ | Erreur de données : %1 : %2",
			success: "✅ | Avatar prêt !\nPersonnage : %1\nID : %2\nFond : %3\nSignature : %4\nCouleur : %5",
			defaultColor: "par défaut",
			error: "❌ | Une erreur est survenue\n%1 : %2"
		}
	},
	badwords: {
		description: "Gérer les mots interdits ; deux avertissements entraînent l'expulsion",
		guide: "   {pn} add <mots> : ajouter des mots interdits\n   {pn} delete <mots> : supprimer des mots interdits\n   {pn} list : afficher la liste\n   {pn} on/off : activer ou désactiver l'alerte",
		text: {
			onText: "activé",
			offText: "désactivé",
			onlyAdmin: "⚠️ | Seuls les Jōnin peuvent gérer les mots interdits.",
			missingWords: "⚠️ | Indique les mots à bannir.",
			addedSuccess: "✅ | %1 mot(s) ajouté(s) à la liste interdite.",
			alreadyExist: "❌ | Ces mots étaient déjà bannis : %2",
			tooShort: "⚠️ | Ces mots sont trop courts (minimum 2 caractères) : %2",
			onlyAdmin2: "⚠️ | Seuls les Jōnin peuvent supprimer des mots interdits.",
			deletedSuccess: "✅ | %1 mot(s) retiré(s) de la liste interdite.",
			notExist: "❌ | Ces mots ne sont pas dans la liste : %2",
			emptyList: "📜 | La liste des mots interdits est vide.",
			badWordsList: "📜 | Mots interdits : %1",
			onlyAdmin3: "⚠️ | Seuls les Jōnin peuvent gérer cette option.",
			turnedOnOrOff: "✅ | L'alerte des mots interdits est maintenant %1.",
			onlyAdmin4: "⚠️ | Seuls les Jōnin peuvent retirer un avertissement.",
			missingTarget: "⚠️ | Identifie le membre ou indique son ID.",
			notWarned: "⚠️ | %1 n'a reçu aucun avertissement.",
			removedWarn: "✅ | %1 | %2 : avertissement retiré.",
			warned: "⚠️ | Le mot '%1' est interdit. Modère-toi pour rester dans le groupe.",
			warned2: "🚫 | Mot interdit '%1' détecté. Deuxième avertissement : expulsion du groupe.",
			needAdmin: "⚡ | J'ai besoin des droits administrateur pour expulser ce membre.",
			unwarned: "✅ | Avertissement retiré pour %1 | %2"
		}
	},
	balance: {
		description: "Voir son solde ou celui d'un membre",
		guide: "   {pn} : afficher ton solde\n   {pn} @tag : afficher le solde du membre identifié",
		text: {
			money: "🍥 | Solde actuel : %1$",
			moneyOf: "🍥 | %1 possède %2$"
		}
	},
	help: {
		description: "Afficher l'aide des commandes",
		guide: "{pn} [vide | page | nom_commande]",
		text: {
			help: "╭─────────────⭓\n%1\n├─────⭔\n│ Page [ %2/%3 ]\n│ Actuellement, le système Minato possède %4 commandes utilisables.\n│ » Tape %5help <page> pour continuer.\n╰─────────────⭓",
			help2: "%1├───────⭔\n│ » %2 commandes disponibles.\n│ » Tape %3help <nom> pour voir les détails.\n│ %4\n╰─────────────⭓",
			commandNotFound: "❌ | La commande \"%1\" n'existe pas.",
			getInfoCommand: "╭── NOM ────⭓\n│ %1\n├── INFOS\n│ Description : %2\n│ Alias : %3\n│ Alias du groupe : %4\n│ Version : %5\n│ Permission : %6\n│ Temps d'attente : %7s\n│ Auteur : %8\n╰─────────────⭓",
			doNotHave: "Aucun",
			roleText0: "0 (Tous les membres)",
			roleText1: "1 (Administrateurs du groupe)",
			roleText2: "2 (Administrateur du bot)",
			roleText0setRole: "0 (Tous)",
			roleText1setRole: "1 (Administrateurs)",
			pageNotFound: "⚠️ | La page %1 n'existe pas."
		}
	}
};
