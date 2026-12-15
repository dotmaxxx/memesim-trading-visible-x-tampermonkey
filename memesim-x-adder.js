// ==UserScript==
// @name         Indicators - Adding X [HUGGINGFACE]
// @author       ox
// @namespace    neon-indicators
// @version      1.1.0
// @description  Adds individual X buttons to indicator rows
// @match        *://memesim.exchange/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(() => {
    'use strict';

    const STYLE_ID = 'tm-indicator-remove-styles';
    const BUTTON_CLASS = 'tm-indicator-remove';

    function addStyles() {
        if (document.getElementById(STYLE_ID)) return;

        const style = document.createElement('style');
        style.id = STYLE_ID;

        style.textContent = `
            .${BUTTON_CLASS} {
                width: 30px;
                height: 30px;
                flex-shrink: 0;
                display: flex;
                align-items: center;
                justify-content: center;
                border: none;
                border-radius: 6px;
                background: transparent;
                color: #85858f;
                font-size: 21px;
                line-height: 1;
                cursor: pointer;
                transition: background .15s, color .15s;
            }

            .${BUTTON_CLASS}:hover {
                color: #ff5555;
                background: rgba(255, 70, 70, .12);
            }

            .${BUTTON_CLASS}:active {
                transform: scale(.92);
            }
        `;

        document.head.appendChild(style);
    }





    function findRemoveControl(name) {
        const normalize = value =>
        (value || '').trim().toLowerCase();

        const target = normalize(name);

        // Search actual chart indicator rows, not the modal.
        const rows = [...document.querySelectorAll('[data-ind-row]')];

        for (const row of rows) {
            const indicatorButton = row.querySelector(
                'button[title]'
            );

            if (!indicatorButton) continue;

            // Match the indicator's actual name.
            if (normalize(indicatorButton.title) !== target)
                continue;

            // Find the website's REAL delete button.
            const deleteButton = row.querySelector(
                'button[data-ind-act="delete"]'
            );

            if (deleteButton) {
                console.info(
                    '[Indicators] Found actual chart delete button:',
                    name,
                    deleteButton
                );

                return deleteButton;
            }
        }

        console.warn(
            '[Indicators] Chart delete button not found:',
            name
        );

        return null;
    }





    function injectButtons() {
        addStyles();

        const indicators = document.querySelectorAll(
            'button[data-ind-kind]'
        );

        indicators.forEach(indicator => {
            const row = indicator.parentElement;

            if (!row || row.querySelector(`.${BUTTON_CLASS}`))
                return;

            const active = indicator.querySelector(
                'span[title="On your charts"]'
            );

            if (!active) return;

            const name = [...indicator.querySelectorAll('span')]
                .map(span => span.textContent.trim())
                .find(text =>
                    text &&
                    text !== 'On your charts'
                );

            if (!name) return;

            const button = document.createElement('button');

            button.type = 'button';
            button.className = BUTTON_CLASS;
            button.textContent = '×';
            button.title = `Remove ${name}`;
            button.setAttribute('aria-label', `Remove ${name}`);

            button.addEventListener('click', event => {
                event.preventDefault();
                event.stopPropagation();

                const removeButton = findRemoveControl(name);

                if (removeButton) {
                    console.info('[Indicators] Clicking native X:', name);
                    removeButton.click();
                } else {
                    console.warn(
                        '[Indicators] Native removal control not found:',
                        name
                    );

                    console.debug(
                        '[Indicators] Matching chart elements:',
                        [...document.querySelectorAll('body *')]
                            .filter(element =>
                                element.textContent.trim().toLowerCase()
                                    === name.toLowerCase()
                            )
                    );
                }
            });

            row.appendChild(button);
        });
    }

    let updateScheduled = false;

    const observer = new MutationObserver(() => {
        if (updateScheduled) return;

        updateScheduled = true;

        requestAnimationFrame(() => {
            updateScheduled = false;
            injectButtons();
        });
    });

    observer.observe(document.documentElement, {
        childList: true,
        subtree: true
    });

    injectButtons();

})();
