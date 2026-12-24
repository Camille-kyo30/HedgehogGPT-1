module.exports = {
	// Tu peux modifier la langue ici ou directement dans les fichiers de commande
	onlyadminbox: {
		description: "Activer/désactiver le mode où seuls les administrateurs peuvent utiliser le bot dans le groupe",
		guide: "   {pn} [on | off]",
		text: {
			turnedOn: "🎀 Mini bot 🎀\n⚡ C'est noté ! Seuls les admins peuvent m'utiliser ici 💕",
			turnedOff: "🎀 Mini bot 🎀\n🍃 Youpi ! Tout le monde peut m'utiliser 💕",
			syntaxError: "🎀 Mini bot 🎀\n⚠️ Oups ! Tape {pn} on ou {pn} off 🥺"
		}
	},
	adduser: {
		description: "Ajouter un membre dans le groupe",
		guide: "   {pn} [lien profil | uid]",
		text: {
			alreadyInGroup: "🎀 Mini bot 🎀\n⚠️ Cette personne est déjà dans le groupe 💕",
			successAdd: "🎀 Mini bot 🎀\n✅ %1 membre(s) ajouté(s) au groupe, bienvenue 💕",
			failedAdd: "🎀 Mini bot 🎀\n❌ Impossible d'ajouter %1 membre(s).",
			approve: "🎀 Mini bot 🎀\n⏳ %1 membre(s) placé(s) en attente d'approbation.",
			invalidLink: "🎀 Mini bot 🎀\n⚠️ Ce lien Facebook semble incorrect.",
			cannotGetUid: "🎀 Mini bot 🎀\n❌ Impossible d'obtenir l'UID de ce membre.",
			linkNotExist: "🎀 Mini bot 🎀\n⚠️ Ce lien de profil n'existe pas.",
			cannotAddUser: "🎀 Mini bot 🎀\n🚫 Ajout impossible : utilisateur bloqué ou requête privée."
		}
	},
	admin: {
		description: "Ajouter, retirer ou lister les administrateurs du bot",
		guide: "   {pn} [add | -a] <uid> : Ajouter un administrateur\n\t  {pn} [remove | -r] <uid> : Retirer un administrateur\n\t  {pn} [list | -l] : Voir les administrateurs",
		text: {
			added: "🎀 Mini bot 🎀\n✅ %1 membre(s) devenu(s) admin 💕 :\n%2",
			alreadyAdmin: "\n⚠️ | Ces %1 membre(s) sont déjà admins :\n%2",
			missingIdAdd: "🎀 Mini bot 🎀\n⚠️ Indique l'ID ou identifie un membre à promouvoir.",
			removed: "🎀 Mini bot 🎀\n✅ %1 membre(s) n'est/ne sont plus admin :\n%2",
			notAdmin: "🎀 Mini bot 🎀\n⚠️ Ces %1 membre(s) ne sont pas administrateurs :\n%2",
			missingIdRemove: "🎀 Mini bot 🎀\n⚠️ Indique l'ID ou identifie le membre à rétrograder.",
			listAdmin: "🎀 Mini bot 🎀\n🍥 Voici mes admins 💕 :\n%1"
		}
	},
	adminonly: {
		description: "Activer/désactiver l'utilisation du bot uniquement pour les administrateurs",
		guide: "{pn} [on | off]",
		text: {
			turnedOn: "🎀 Mini bot 🎀\n⚡ Maintenant, seuls mes admins peuvent me commander 💕",
			turnedOff: "🎀 Mini bot 🎀\n🔓 Je suis disponible pour tout le monde 💕",
			syntaxError: "🎀 Mini bot 🎀\n⚠️ Utilise : {pn} on ou {pn} off."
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
			loading: "🎀 Mini bot 🎀\n⚡ Je cherche ton image, une petite seconde 💕",
			error: "🎀 Mini bot 🎀\n❌ Oups, l'image n'est pas venue 🥺 Réessaie bientôt."
		}
	},
	antichangeinfobox: {
		description: "Empêcher les modifications non autorisées des informations du groupe",
		guide: "   {pn} avt [on | off] : verrouiller l'avatar\n   {pn} name [on | off] : verrouiller le nom\n   {pn} theme [on | off] : verrouiller le thème\n   {pn} emoji [on | off] : verrouiller l'emoji",
		text: {
			antiChangeAvatarOn: "🎀 Mini bot 🎀\n🔒 Avatar du groupe verrouillé.",
			antiChangeAvatarOff: "🎀 Mini bot 🎀\n🔓 Avatar du groupe déverrouillé.",
			missingAvt: "🎀 Mini bot 🎀\n⚠️ Aucun avatar n'est défini pour ce groupe.",
			antiChangeNameOn: "🎀 Mini bot 🎀\n🔒 Nom du groupe verrouillé.",
			antiChangeNameOff: "🎀 Mini bot 🎀\n🔓 Nom du groupe déverrouillé.",
			antiChangeThemeOn: "🎀 Mini bot 🎀\n🔒 Thème du groupe verrouillé.",
			antiChangeThemeOff: "🎀 Mini bot 🎀\n🔓 Thème du groupe déverrouillé.",
			antiChangeEmojiOn: "🎀 Mini bot 🎀\n🔒 Emoji du groupe verrouillé.",
			antiChangeEmojiOff: "🎀 Mini bot 🎀\n🔓 Emoji du groupe déverrouillé.",
			antiChangeAvatarAlreadyOn: "🎀 Mini bot 🎀\n⚠️ Le verrouillage de l'avatar est déjà actif.",
			antiChangeNameAlreadyOn: "🎀 Mini bot 🎀\n⚠️ Le verrouillage du nom est déjà actif.",
			antiChangeThemeAlreadyOn: "🎀 Mini bot 🎀\n⚠️ Le verrouillage du thème est déjà actif.",
			antiChangeEmojiAlreadyOn: "🎀 Mini bot 🎀\n⚠️ Le verrouillage de l'emoji est déjà actif."
		}
	},
	appstore: {
		description: "Rechercher une application sur l'App Store",
		text: {
			missingKeyword: "🎀 Mini bot 🎀\n⚠️ Indique le nom de l'application recherchée.",
			noResult: "🎀 Mini bot 🎀\n❌ Aucun résultat trouvé pour '%1' sur l'App Store."
		}
	},
	autosetname: {
		description: "Changer automatiquement le surnom des nouveaux membres",
		guide: "   {pn} set <surnom> : configurer le format (ex : {userName} ⚡)\n   {pn} [on | off] : activer/désactiver\n   {pn} [view | info] : afficher la configuration",
		text: {
			missingConfig: "🎀 Mini bot 🎀\n⚠️ Indique le format du surnom souhaité.",
			configSuccess: "🎀 Mini bot 🎀\n✅ Configuration enregistrée avec succès.",
			currentConfig: "🎀 Mini bot 🎀\n📜 Configuration actuelle :\n%1",
			notSetConfig: "🎀 Mini bot 🎀\n❌ Aucune configuration trouvée pour ce groupe.",
			syntaxError: "🎀 Mini bot 🎀\n⚠️ Utilise uniquement '{pn} on' ou '{pn} off'.",
			turnOnSuccess: "🎀 Mini bot 🎀\n⚡ Attribution automatique des surnoms activée.",
			turnOffSuccess: "🎀 Mini bot 🎀\n🍃 Attribution automatique des surnoms désactivée.",
			error: "🎀 Mini bot 🎀\n❌ Erreur : désactive le lien d'invitation du groupe puis réessaie."
		}
	},
	avatar: {
		description: "Créer un avatar animé avec une signature",
		guide: "{p}{n} <id/nom> | <texte> | <signature> | <couleur/hex>\n{p}{n} help : afficher l'aide",
		text: {
			initImage: "🎀 Mini bot 🎀\n🎨 Je prépare ton avatar 💕",
			invalidCharacter: "🎀 Mini bot 🎀\n⚠️ %1 personnages disponibles. Indique un ID valide.",
			notFoundCharacter: "🎀 Mini bot 🎀\n❌ Aucun personnage nommé '%1' n'a été trouvé.",
			errorGetCharacter: "🎀 Mini bot 🎀\n❌ Erreur de données : %1 : %2",
			success: "🎀 Mini bot 🎀\n✅ Avatar prêt !\nPersonnage : %1\nID : %2\nFond : %3\nSignature : %4\nCouleur : %5",
			defaultColor: "par défaut",
			error: "🎀 Mini bot 🎀\n❌ Une erreur est survenue\n%1 : %2"
		}
	},
	badwords: {
		description: "Gérer les mots interdits ; deux avertissements entraînent l'expulsion",
		guide: "   {pn} add <mots> : ajouter des mots interdits\n   {pn} delete <mots> : supprimer des mots interdits\n   {pn} list : afficher la liste\n   {pn} on/off : activer ou désactiver l'alerte",
		text: {
			onText: "activé",
			offText: "désactivé",
			onlyAdmin: "🎀 Mini bot 🎀\n⚠️ Seuls les admins peuvent gérer les mots interdits.",
			missingWords: "🎀 Mini bot 🎀\n⚠️ Indique les mots à bannir.",
			addedSuccess: "🎀 Mini bot 🎀\n✅ %1 mot(s) ajouté(s) à la liste interdite.",
			alreadyExist: "🎀 Mini bot 🎀\n❌ Ces mots étaient déjà bannis : %2",
			tooShort: "🎀 Mini bot 🎀\n⚠️ Ces mots sont trop courts (minimum 2 caractères) : %2",
			onlyAdmin2: "🎀 Mini bot 🎀\n⚠️ Seuls les admins peuvent supprimer des mots interdits.",
			deletedSuccess: "🎀 Mini bot 🎀\n✅ %1 mot(s) retiré(s) de la liste interdite.",
			notExist: "🎀 Mini bot 🎀\n❌ Ces mots ne sont pas dans la liste : %2",
			emptyList: "🎀 Mini bot 🎀\n📜 La liste des mots interdits est vide.",
			badWordsList: "🎀 Mini bot 🎀\n📜 Mots interdits : %1",
			onlyAdmin3: "🎀 Mini bot 🎀\n⚠️ Seuls les admins peuvent gérer cette option.",
			turnedOnOrOff: "🎀 Mini bot 🎀\n✅ L'alerte des mots interdits est maintenant %1.",
			onlyAdmin4: "🎀 Mini bot 🎀\n⚠️ Seuls les admins peuvent retirer un avertissement.",
			missingTarget: "🎀 Mini bot 🎀\n⚠️ Identifie le membre ou indique son ID.",
			notWarned: "🎀 Mini bot 🎀\n⚠️ %1 n'a reçu aucun avertissement.",
			removedWarn: "🎀 Mini bot 🎀\n✅ %1 | %2 : avertissement retiré.",
			warned: "🎀 Mini bot 🎀\n⚠️ Le mot '%1' est interdit. Modère-toi pour rester dans le groupe.",
			warned2: "🎀 Mini bot 🎀\n🚫 Mot interdit '%1' détecté. Deuxième avertissement : expulsion du groupe.",
			needAdmin: "🎀 Mini bot 🎀\n⚡ J'ai besoin des droits administrateur pour expulser ce membre.",
			unwarned: "🎀 Mini bot 🎀\n✅ Avertissement retiré pour %1 | %2"
		}
	},
	balance: {
		description: "Voir son solde ou celui d'un membre",
		guide: "   {pn} : afficher ton solde\n   {pn} @tag : afficher le solde du membre identifié",
		text: {
			money: "🎀 Mini bot 🎀\n🍥 Solde actuel : %1$",
			moneyOf: "🎀 Mini bot 🎀\n🍥 %1 possède %2$"
		}
	},
	help: {
		description: "Afficher l'aide des commandes",
		guide: "{pn} [vide | page | nom_commande]",
		text: {
			help: "╭── 🎀 Mini bot 🎀 ──⭓\n%1\n├─────⭔\n│ Page [ %2/%3 ]\n│ J'ai %4 commandes pour toi 💕\n│ » Tape %5help <page> pour continuer.\n╰─────────────⭓",
			help2: "%1├───────⭔\n│ 🎀 %2 commandes disponibles.\n│ » Tape %3help <nom> pour voir les détails.\n│ %4\n╰─────────────⭓",
			commandNotFound: "🎀 Mini bot 🎀\n❌ La commande \"%1\" n'existe pas.",
			getInfoCommand: "╭── 🎀 Mini bot 🎀 ──⭓\n├── NOM\n│ %1\n├── INFOS\n│ Description : %2\n│ Alias : %3\n│ Alias du groupe : %4\n│ Version : %5\n│ Permission : %6\n│ Temps d'attente : %7s\n│ Auteur : %8\n╰─────────────⭓",
			doNotHave: "Aucun",
			roleText0: "0 (Tous les membres)",
			roleText1: "1 (Administrateurs du groupe)",
			roleText2: "2 (Administrateur du bot)",
			roleText0setRole: "0 (Tous)",
			roleText1setRole: "1 (Administrateurs)",
			pageNotFound: "🎀 Mini bot 🎀\n⚠️ La page %1 n'existe pas."
		}
	}
};
