module.exports = {
	// Tu peux modifier la langue ici ou directement dans les fichiers de commande
	onlyadminbox: {
		description: "Activer/désactiver le mode où seuls les admins peuvent utiliser le bot dans le groupe",
		guide: "   {pn} [on | off]",
		text: {
			turnedOn: "🍎 | Mode 'Admins Uniquement' activé. Les autres mogos regardent seulement !",
			turnedOff: "✅ | Mode 'Tout le monde' activé. Le bot est libre pour tous.",
			syntaxError: "⚠️ | Erreur de syntaxe, utilise : {pn} on ou {pn} off, mogo."
		}
	},
	adduser: {
		description: "Ajouter un mogo dans ton groupe",
		guide: "   {pn} [lien profil | uid]",
		text: {
			alreadyInGroup: "⚠️ | Ce mogo est déjà dans le groupe hein.",
			successAdd: "✅ | On a ajouté %1 membres dans le game.",
			failedAdd: "❌ | Échec de l'ajout pour %1 membres.",
			approve: "⏳ | On a mis %1 membres sur la liste d'attente (approbation).",
			invalidLink: "⚠️ | Ton lien Facebook n'est pas bon, vérifie bien.",
			cannotGetUid: "❌ | Impossible de récupérer l'UID de ce mogo.",
			linkNotExist: "⚠️ | Ce lien de profil n'existe pas.",
			cannotAddUser: "🚫 | Bot bloqué ou le mogo a barré les inconnus pour l'ajouter."
		}
	},
	admin: {
		description: "Ajouter, retirer ou lister les admins du bot",
		guide: "   {pn} [add | -a] <uid>: Donner le grade admin\n\t  {pn} [remove | -r] <uid>: Enlever le grade admin\n\t  {pn} [list | -l]: Voir tous les chefs",
		text: {
			added: "✅ | Grade Admin donné à %1 mogos :\n%2",
			alreadyAdmin: "\n⚠️ | Ces %1 mogos sont déjà chefs ici :\n%2",
			missingIdAdd: "⚠️ | Mets l'ID ou tague quelqu'un pour le mettre admin.",
			removed: "✅ | Grade Admin retiré pour %1 mogos :\n%2",
			notAdmin: "⚠️ | Ces %1 mogos n'ont même pas de grade admin :\n%2",
			missingIdRemove: "⚠️ | Mets l'ID ou tague le mogo pour enlever son grade.",
			listAdmin: "👑 | Voici la liste des patrons (Admins) :\n%1"
		}
	},
	adminonly: {
		description: "Activer/désactiver l'utilisation du bot uniquement pour les admins système",
		guide: "{pn} [on | off]",
		text: {
			turnedOn: "🍎 | Désormais, seuls les vrais admins peuvent me toucher.",
			turnedOff: "🔓 | Le bot est ouvert à tout le monde maintenant.",
			syntaxError: "⚠️ | Erreur, utilise : {pn} on ou {pn} off."
		}
	},
	all: {
		description: "Tagguer tous les membres du groupe (Appel général)",
		guide: "{pn} [ton message | vide]"
	},
	anime: {
		description: "Envoyer une image d'anime aléatoire",
		guide: "{pn} <endpoint>\n   Endpoints : neko, kitsune, hug, pat, waifu, cry, kiss, slap, smug, punch",
		text: {
			loading: "⏳ | Camille 2.0 cherche l'image, patiente un peu...",
			error: "❌ | Petit souci technique, réessaie plus tard."
		}
	},
	antichangeinfobox: {
		description: "Empêcher les gens de changer les infos du groupe",
		guide: "   {pn} avt [on | off]: anti-changement d'avatar\n   {pn} name [on | off]: anti-changement de nom\n   {pn} theme [on | off]: anti-changement de thème\n   {pn} emoji [on | off]: anti-changement d'emoji",
		text: {
			antiChangeAvatarOn: "✅ | Anti-changement d'avatar activé.",
			antiChangeAvatarOff: "🔓 | On peut changer l'avatar maintenant.",
			missingAvt: "⚠️ | Le groupe n'a pas d'avatar défini.",
			antiChangeNameOn: "✅ | Nom du groupe verrouillé.",
			antiChangeNameOff: "🔓 | Nom du groupe déverrouillé.",
			antiChangeThemeOn: "✅ | Thème verrouillé.",
			antiChangeThemeOff: "🔓 | Thème libre.",
			antiChangeEmojiOn: "✅ | Emoji verrouillé.",
			antiChangeEmojiOff: "🔓 | Emoji libre.",
			antiChangeAvatarAlreadyOn: "⚠️ | L'anti-changement d'avatar est déjà en marche.",
			antiChangeNameAlreadyOn: "⚠️ | L'anti-changement de nom est déjà activé.",
			antiChangeThemeAlreadyOn: "⚠️ | L'anti-changement de thème est déjà activé.",
			antiChangeEmojiAlreadyOn: "⚠️ | L'anti-changement d'emoji est déjà activé."
		}
	},
	appstore: {
		description: "Chercher une appli sur l'App Store",
		text: {
			missingKeyword: "⚠️ | Tu n'as pas dit quelle appli tu cherches.",
			noResult: "❌ | Rien trouvé pour '%1' sur l'App Store."
		}
	},
	autosetname: {
		description: "Changer automatiquement le surnom des nouveaux",
		guide: "   {pn} set <surnom>: configurer le format (ex: {userName} 🚀)\n   {pn} [on | off]: activer/désactiver\n   {pn} [view | info]: voir la config actuelle",
		text: {
			missingConfig: "⚠️ | Envoie le format que tu veux pour le surnom.",
			configSuccess: "🍎 | Configuration enregistrée avec succès.",
			currentConfig: "📑 | Config actuelle de autoSetName :\n%1",
			notSetConfig: "❌ | Aucune config trouvée pour ce groupe.",
			syntaxError: "⚠️ | Utilise seulement '{pn} on' ou '{pn} off'.",
			turnOnSuccess: "✅ | autoSetName activé.",
			turnOffSuccess: "✅ | autoSetName désactivé.",
			error: "❌ | Erreur ! Essaie de désactiver le lien d'invitation du groupe."
		}
	},
	avatar: {
		description: "Créer un avatar anime avec signature",
		guide: "{p}{n} <id/nom perso> | <texte fond> | <signature> | <couleur/hex>\n{p}{n} help: voir comment faire",
		text: {
			initImage: "🎨 | Création de ton avatar en cours...",
			invalidCharacter: "⚠️ | Il n'y a que %1 personnages. Entre un ID valide.",
			notFoundCharacter: "❌ | Aucun perso nommé '%1' trouvé.",
			errorGetCharacter: "❌ | Erreur de données : %1: %2",
			success: "✅ Ton Avatar est prêt !\nPerso: %1\nID: %2\nFond: %3\nSignature: %4\nCouleur: %5",
			defaultColor: "par défaut",
			error: "❌ Une erreur est survenue\n%1: %2"
		}
	},
	badwords: {
		description: "Gérer les gros mots (2 avertissements = Kick)",
		guide: "   {pn} add <mots>: bannir des mots\n   {pn} delete <mots>: autoriser des mots\n   {pn} list: voir les mots bannis\n   {pn} on/off: activer l'alerte",
		text: {
			onText: "activé",
			offText: "désactivé",
			onlyAdmin: "⚠️ | Seuls les admins peuvent bannir des mots.",
			missingWords: "⚠️ | Quels sont les mots à bannir ?",
			addedSuccess: "✅ | %1 mots ajoutés à la liste noire.",
			alreadyExist: "❌ | %1 mots étaient déjà là : %2",
			tooShort: "⚠️ | Ces mots sont trop courts (min 2 carac) : %2",
			onlyAdmin2: "⚠️ | Seuls les admins peuvent supprimer des mots.",
			deletedSuccess: "✅ | %1 mots retirés de la liste noire.",
			notExist: "❌ | Ces mots ne sont pas dans la liste : %2",
			emptyList: "📂 | La liste des mots bannis est vide.",
			badWordsList: "📑 | Mots interdits ici : %1",
			onlyAdmin3: "⚠️ | Seuls les admins gèrent cette option.",
			turnedOnOrOff: "✅ | L'alerte gros mots est désormais %1.",
			onlyAdmin4: "⚠️ | Seuls les admins peuvent enlever un avertissement.",
			missingTarget: "⚠️ | Tague le mogo ou mets son ID.",
			notWarned: "⚠️ | %1 n'a aucun avertissement.",
			removedWarn: "✅ | %1 | %2 : Un avertissement a été retiré.",
			warned: "⚠️ | Le mot '%1' est interdit ! Fais attention sinon tu vas quitter le groupe.",
			warned2: "🚫 | '%1' détecté. C'est ta 2ème fois, on te libère du groupe.",
			needAdmin: "Il me faut les droits admin pour kick les impolis.",
			unwarned: "✅ | Avertissement retiré pour %1 | %2"
		}
	},
	balance: {
		description: "Voir ton argent ou celui d'un mogo",
		guide: "   {pn}: ton argent\n   {pn} @tag: argent du mogo taggué",
		text: {
			money: "💰 | Tu as actuellement %1$ sur ton compte.",
			moneyOf: "💰 | %1 a %2$ sur son compte."
		}
	},
	help: {
		description: "Voir comment utiliser les commandes",
		guide: "{pn} [vide | page | nom_commande]",
		text: {
			help: "╭─────────────⭓\n%1\n├─────⭔\n│ Page [ %2/%3 ]\n│ Actuellement, Camille 2.0 a %4 commandes utilisables.\n│ » Tape %5help <page> pour la suite.\n│ » Tape %5help <nom> pour les détails.\n├────────⭔\n│ %6\n╰─────────────⭓",
			help2: "%1├───────⭔\n│ » Bot possède %2 commandes.\n│ » Tape %3help <nom> pour savoir comment ça marche.\n│ %4\n╰─────────────⭓",
			commandNotFound: "❌ | La commande \"%1\" n'existe pas chez moi.",
			getInfoCommand: "╭── NOM ────⭓\n│ %1\n├── INFOS\n│ Description: %2\n│ Alias: %3\n│ Alias Groupe: %4\n│ Version: %5\n│ Permission: %6\n│ Cooldown: %7s\n│ Auteur: %8\n├── UTILISATION\n%9\n├── NOTES\n│ <XXXXX> : à changer\n│ [a|b|c] : choisir un des trois\n╰──────⭔",
			doNotHave: "Aucun",
			roleText0: "0 (Tous les mogos)",
			roleText1: "1 (Admins du groupe)",
			roleText2: "2 (Admin du Bot)",
			roleText0setRole: "0 (Tous)",
			roleText1setRole: "1 (Admins)",
			pageNotFound: "⚠️ | La page %1 n'existe pas."
		}
	}
};
