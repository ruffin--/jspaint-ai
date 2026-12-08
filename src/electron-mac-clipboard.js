/* global module */
// macOS needs native edit commands to dispatch clipboard events to the focused web content.
function installMacClipboardShortcuts(webContents) {
	webContents.on("before-input-event", (event, input) => {
		if (input.type !== "keyDown" || !input.meta || input.control || input.alt || input.shift) {
			return;
		}
		switch (input.key.toLowerCase()) {
			case "c":
				webContents.copy();
				break;
			case "x":
				webContents.cut();
				break;
			case "v":
				webContents.paste();
				break;
			default:
				return;
		}
		event.preventDefault();
	});
}

module.exports = { installMacClipboardShortcuts };
