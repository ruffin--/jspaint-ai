/// <reference types="Cypress" />

context("menu access keys", () => {
	it("opens a menu with a macOS Option character and activates its item", () => {
		cy.visit("/", {
			onBeforeLoad(win) {
				Object.defineProperty(win.navigator, "platform", { value: "MacIntel" });
			},
		});
		cy.window().should("have.property", "api_for_cypress_tests");
		cy.window().then((win) => {
			let opened = 0;
			const menu = win.MenuBar({
				"&File": [{ label: "&Open", action: () => { opened++; } }],
			});
			win.document.body.appendChild(menu.element);
			menu.setKeyboardScope(menu.element);
			menu.element.dispatchEvent(new win.KeyboardEvent("keydown", {
				key: "ƒ", code: "KeyF", altKey: true, bubbles: true, cancelable: true,
			}));
			const button = menu.element.querySelector(".file-menu-button");
			expect(button.getAttribute("aria-expanded")).to.equal("true");
			win.document.activeElement.dispatchEvent(new win.KeyboardEvent("keydown", {
				key: "ø", code: "KeyO", altKey: true, bubbles: true, cancelable: true,
			}));
			expect(opened).to.equal(1);
		});
	});

	it("does not interpret Option-produced characters as physical keys on other platforms", () => {
		cy.visit("/", {
			onBeforeLoad(win) {
				Object.defineProperty(win.navigator, "platform", { value: "Win32" });
			},
		});
		cy.window().should("have.property", "api_for_cypress_tests");
		cy.window().then((win) => {
			const menu = win.MenuBar({ "&File": [{ label: "&Open", action: () => {} }] });
			win.document.body.appendChild(menu.element);
			menu.setKeyboardScope(menu.element);
			menu.element.dispatchEvent(new win.KeyboardEvent("keydown", {
				key: "ƒ", code: "KeyF", altKey: true, bubbles: true, cancelable: true,
			}));
			expect(menu.element.querySelector(".file-menu-button").getAttribute("aria-expanded")).not.to.equal("true");
		});
	});

	it("keeps Command selection shortcuts available", () => {
		cy.visit("/");
		cy.window().should("have.property", "api_for_cypress_tests");
		cy.window().then((win) => {
			win.document.body.dispatchEvent(new win.KeyboardEvent("keydown", {
				key: "a", code: "KeyA", metaKey: true, bubbles: true, cancelable: true,
			}));
		});
		cy.get(".selection").should("exist");
	});
});
