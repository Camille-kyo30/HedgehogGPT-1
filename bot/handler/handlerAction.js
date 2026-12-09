const createFuncMessage = global.utils.message;
const handlerCheckDB = require("./handlerCheckData.js");

module.exports = (api, threadModel, userModel, dashBoardModel, globalModel, usersData, threadsData, dashBoardData, globalData) => {
	const handlerEvents = require(process.env.NODE_ENV == 'development' ? "./handlerEvents.dev.js" : "./handlerEvents.js")(
		api, threadModel, userModel, dashBoardModel, globalModel,
		usersData, threadsData, dashBoardData, globalData
	);

	return async function (event) {
		// Mark incoming Messenger messages as read/seen automatically.
		if (event.type === "message" && event.threadID) {
			try {
				await api.markAsRead(event.threadID, true);
				await api.markAsSeen?.();
			}
			catch (error) {
				global.utils.log.warn("MESSENGER SEEN", `Unable to mark thread ${event.threadID} as seen`, error);
			}
		}

		// Check if the bot is in the inbox and anti inbox is enabled
		if (
			global.GoatBot.config.antiInbox == true &&
			(event.senderID == event.threadID || event.userID == event.senderID || event.isGroup == false) &&
			(event.senderID || event.userID || event.isGroup == false)
		)
			return;

		const message = createFuncMessage(api, event);
		const originalReply = message.reply;

		// Only command responses display the typing indicator; normal chat messages do not.
		message.reply = async function (form, callback) {
			if (!event.threadID || typeof api.sendTypingIndicator !== "function")
				return originalReply(form, callback);

			const endTyping = api.sendTypingIndicator(event.threadID, () => {}, !!event.isGroup);
			try {
				await new Promise(resolve => setTimeout(resolve, 700));
				return await originalReply(form, callback);
			}
			finally {
				if (typeof endTyping === "function")
					endTyping();
			}
		};

		await handlerCheckDB(usersData, threadsData, event);
		const handlerChat = await handlerEvents(event, message);
		if (!handlerChat)
			return;

		const {
			onAnyEvent, onFirstChat, onStart, onChat,
			onReply, onEvent, handlerEvent, onReaction,
			typ, presence, read_receipt
		} = handlerChat;

		onAnyEvent();
		switch (event.type) {
			case "message":
			case "message_reply":
			case "message_unsend": {
				onFirstChat();
				const prefix = event.threadID ? global.utils.getPrefix(event.threadID) : global.GoatBot.config.prefix;
				const isPrefixedMessage = typeof event.body === "string" && event.body.startsWith(prefix);
				const adminIDs = (global.GoatBot.config.adminBot || []).map(String);
				const senderID = String(event.senderID || event.userID || event.author || "");

				// Unprefixed onChat handlers can execute commands/actions: allow these only for bot admins.
				if (isPrefixedMessage || adminIDs.includes(senderID))
					onChat();

				onStart();
				onReply();
				break;
			}
			case "event":
				handlerEvent();
				onEvent();
				break;
			case "message_reaction":
				onReaction();
				break;
			case "typ":
				typ();
				break;
			case "presence":
				presence();
				break;
			case "read_receipt":
				read_receipt();
				break;
			default:
				break;
		}
	};
};
