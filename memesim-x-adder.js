
// ==UserScript==
// @name         Indicators - Adding X [HUGGINGFACE]
// @author       ox
// @namespace    neon-indicators
// @version      1.0.0
// @description  Adds individual X buttons to indicator rows
// @match        *://memesim.exchange/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(() => {
    'use strict';

    const STYLE_ID = 'tm-indicator-remove-styles';

    function addStyles() {
        if (document.getElementById(STYLE_ID)) return;

        const style = document.createElement('style');
        style.id = STYLE_ID;

        style.textContent = `
            .tm-indicator-remove {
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

            .tm-indicator-remove:hover {
                color: #ff5555;
                background: rgba(255, 70, 70, .12);
            }

            .tm-indicator-remove:active {
                transform: scale(.92);
            }
        `;

        document.head.appendChild(style);
    }

    function findRemoveControl(name) {
        const buttons = [...document.querySelectorAll('button')];

        return buttons.find(button => {
            if (button.classList.contains('tm-indicator-remove'))
                return false;

            const label = [
                button.getAttribute('aria-label'),
                button.getAttribute('title'),
                button.textContent
            ].filter(Boolean).join(' ').toLowerCase();

            const indicator = name.toLowerCase();

            return (
                label.includes(indicator) &&
                /(remove|delete|close)/i.test(label)
            );
        });
    }

    function injectButtons() {
        addStyles();

        const indicators = document.querySelectorAll(
            'button[data-ind-kind]'
        );

        indicators.forEach(indicator => {
            const row = indicator.parentElement;

            if (!row || row.querySelector('.tm-indicator-remove'))
                return;

            // Only show X for indicators marked as active.
            const active = indicator.querySelector('span[title="On your charts"]');

            if (!active) return;

            const name = indicator.querySelector('span')?.textContent?.trim();

            if (!name) return;

            const button = document.createElement('button');

            button.type = 'button';
            button.className = 'tm-indicator-remove';
            button.innerHTML = '&times;';
            button.title = `Remove ${name}`;
            button.setAttribute('aria-label', `Remove ${name}`);

            button.addEventListener('click', event => {
                event.preventDefault();
                event.stopPropagation();

                const removeButton = findRemoveControl(name);

                if (removeButton) {
                    removeButton.click();
                } else {
                    console.warn(
                        '[Indicators] No native removal control found for:',
                        name
                    );

                    alert(
                        `Could not find the chart removal control for ${name}.`
                    );
                }
            });

            row.appendChild(button);
        });
    }

    const observer = new MutationObserver(() => {
        injectButtons();
    });

    observer.observe(document.documentElement, {
        childList: true,
        subtree: true
    });

    injectButtons();

})();
