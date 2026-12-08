/* global require */
const assert = require("node:assert/strict");
const { test } = require("node:test");
const { installMacClipboardShortcuts } = require("../src/electron-mac-clipboard");

test("Command clipboard shortcuts dispatch native edit commands", () => {
	let handler;
	const calls = [];
	const webContents = {
		on: (name, callback) => {
			assert.equal(name, "before-input-event");
			handler = callback;
		},
		copy: () => calls.push("copy"),
		cut: () => calls.push("cut"),
		paste: () => calls.push("paste"),
	};
	installMacClipboardShortcuts(webContents);
	const input = { type: "keyDown", meta: true, control: false, alt: false, shift: false };
	let prevented = 0;
	const event = { preventDefault: () => prevented++ };

	for (const key of ["c", "X", "v"]) {
		handler(event, { ...input, key });
	}
	assert.deepEqual(calls, ["copy", "cut", "paste"]);
	assert.equal(prevented, 3);

	for (const other of [
		{ key: "a" },
		{ key: "c", type: "keyUp" },
		{ key: "c", meta: false },
		{ key: "c", control: true },
		{ key: "c", alt: true },
		{ key: "c", shift: true },
	]) {
		handler(event, { ...input, ...other });
	}
	assert.deepEqual(calls, ["copy", "cut", "paste"]);
	assert.equal(prevented, 3);
});
