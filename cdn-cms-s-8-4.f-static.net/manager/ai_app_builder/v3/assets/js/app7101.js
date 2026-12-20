// Explain: Site script: mobile menu, active nav link, scroll reveal, back-to-top, print CV, AI assistant.
document.addEventListener('DOMContentLoaded', function () {
    var toggleEl = document.getElementById('navToggle');
    var menuEl = document.getElementById('mobileMenu');

    function closeMenu() {
        if (!menuEl) return;
        menuEl.classList.remove('is-open');
        if (toggleEl) {
            toggleEl.setAttribute('aria-expanded', 'false');
            toggleEl.setAttribute('aria-label', 'Ouvrir le menu');
        }
    }

    function openMenu() {
        if (!menuEl) return;
        menuEl.classList.add('is-open');
        if (toggleEl) {
            toggleEl.setAttribute('aria-expanded', 'true');
            toggleEl.setAttribute('aria-label', 'Fermer le menu');
        }
    }

    if (toggleEl && menuEl) {
        toggleEl.addEventListener('click', function (event) {
            event.stopPropagation();
            if (menuEl.classList.contains('is-open')) {
                closeMenu();
            } else {
                openMenu();
            }
        });

        menuEl.querySelectorAll('a').forEach(function (linkEl) {
            linkEl.addEventListener('click', closeMenu);
        });

        document.addEventListener('click', function (event) {
            if (!menuEl.classList.contains('is-open')) return;
            if (menuEl.contains(event.target) || toggleEl.contains(event.target)) return;
            closeMenu();
        });

        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape') closeMenu();
        });

        window.addEventListener('resize', function () {
            if (window.innerWidth >= 1024) closeMenu();
        });
    }

    // Met en évidence le lien de la page courante
    var currentFile = window.location.pathname.split('/').pop();
    if (!currentFile) currentFile = 'index-2.html';
    document.querySelectorAll('.nav-link, .mobile-link').forEach(function (linkEl) {
        var hrefVal = linkEl.getAttribute('href') || '';
        if ((hrefVal === '' && currentFile === 'index-2.html') || (hrefVal !== '' && hrefVal === currentFile)) {
            linkEl.classList.add('is-active');
        }
    });

    // Apparition au défilement
    var revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        var observer = new window.IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

        revealEls.forEach(function (element) {
            observer.observe(element);
        });
    } else {
        revealEls.forEach(function (element) {
            element.classList.add('is-visible');
        });
    }

    // Bouton de retour en haut
    var topBtn = document.getElementById('backToTop');
    if (topBtn) {
        var updateTopBtn = function () {
            if (window.scrollY > 400) {
                topBtn.classList.add('is-shown');
            } else {
                topBtn.classList.remove('is-shown');
            }
        };

        window.addEventListener('scroll', updateTopBtn, { passive: true });
        updateTopBtn();

        topBtn.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // Année affichée dans le pied de page
    var yearEl = document.getElementById('footerYear');
    if (yearEl) {
        yearEl.textContent = String(new Date().getFullYear());
    }

    // Impression du CV en PDF
    var printBtn = document.getElementById('printCv');
    if (printBtn) {
        printBtn.addEventListener('click', function () {
            window.print();
        });
    }

    // Assistant IA : guide les visiteurs sur le portfolio
    var assistantToggleEl = document.getElementById('assistantToggle');
    var assistantPanelEl = document.getElementById('assistantPanel');

    if (assistantToggleEl && assistantPanelEl) {
        var assistantMessagesEl = document.getElementById('assistantMessages');
        var assistantSuggestionsEl = document.getElementById('assistantSuggestions');
        var assistantFormEl = document.getElementById('assistantForm');
        var assistantInputEl = document.getElementById('assistantInput');
        var assistantSendEl = document.getElementById('assistantSend');
        var assistantCloseEl = document.getElementById('assistantClose');
        var assistantActionsEl = document.getElementById('floatingActions');
        var assistantHistoryArr = [];
        var assistantTypingEl = null;

        var assistantScrollBottom = function () {
            if (assistantMessagesEl) {
                assistantMessagesEl.scrollTop = assistantMessagesEl.scrollHeight;
            }
        };

        var assistantAddMsg = function (textVal, roleVal) {
            if (!assistantMessagesEl) return;
            var bubbleEl = document.createElement('div');
            bubbleEl.className = roleVal === 'user' ? 'assistant-msg assistant-msg--user' : 'assistant-msg assistant-msg--bot';
            var textEl = document.createElement('p');
            textEl.textContent = textVal;
            bubbleEl.appendChild(textEl);
            assistantMessagesEl.appendChild(bubbleEl);
            assistantScrollBottom();
        };

        var assistantHideTyping = function () {
            if (assistantTypingEl && assistantTypingEl.parentNode) {
                assistantTypingEl.parentNode.removeChild(assistantTypingEl);
            }
            assistantTypingEl = null;
        };

        var assistantShowTyping = function () {
            if (!assistantMessagesEl) return;
            assistantHideTyping();
            var typingEl = document.createElement('div');
            typingEl.className = 'assistant-msg assistant-msg--bot assistant-msg--typing';
            var innerEl = document.createElement('p');
            innerEl.innerHTML = '<span></span><span></span><span></span>';
            typingEl.appendChild(innerEl);
            assistantMessagesEl.appendChild(typingEl);
            assistantTypingEl = typingEl;
            assistantScrollBottom();
        };

        var assistantBusy = function (stateVal) {
            if (assistantInputEl) assistantInputEl.disabled = stateVal;
            if (assistantSendEl) assistantSendEl.disabled = stateVal;
        };

        var assistantAsk = function (questionVal) {
            var cleanVal = String(questionVal || '').trim();
            if (!cleanVal) return;

            assistantAddMsg(cleanVal, 'user');
            assistantHistoryArr.push({ role: 'user', content: cleanVal });
            if (assistantHistoryArr.length > 12) {
                assistantHistoryArr = assistantHistoryArr.slice(-12);
            }
            if (assistantInputEl) assistantInputEl.value = '';
            if (assistantSuggestionsEl) assistantSuggestionsEl.classList.add('is-hidden');
            assistantBusy(true);
            assistantShowTyping();

            window.ServerFunction.call('ai_guide', { messages: assistantHistoryArr.slice(-8) }).then(function (resultObj) {
                assistantHideTyping();
                assistantBusy(false);
                var replyVal = resultObj && resultObj.reply ? String(resultObj.reply) : '';
                if (!replyVal) {
                    assistantAddMsg("Je n'ai pas de réponse pour le moment. Écrivez-moi directement sur WhatsApp au +242 06 569 3606.", 'bot');
                    return;
                }
                assistantHistoryArr.push({ role: 'assistant', content: replyVal });
                assistantAddMsg(replyVal, 'bot');
                if (assistantInputEl) assistantInputEl.focus();
            }).catch(function () {
                assistantHideTyping();
                assistantBusy(false);
                assistantAddMsg("La connexion a échoué. Réessayez, ou écrivez-moi sur WhatsApp au +242 06 569 3606.", 'bot');
            });
        };

        var assistantOpen = function () {
            assistantPanelEl.classList.add('is-open');
            assistantPanelEl.setAttribute('aria-hidden', 'false');
            assistantToggleEl.setAttribute('aria-expanded', 'true');
            if (assistantActionsEl) assistantActionsEl.classList.add('is-muted');
            assistantScrollBottom();
            if (assistantInputEl) {
                window.setTimeout(function () {
                    assistantInputEl.focus();
                }, 220);
            }
        };

        var assistantClose = function () {
            assistantPanelEl.classList.remove('is-open');
            assistantPanelEl.setAttribute('aria-hidden', 'true');
            assistantToggleEl.setAttribute('aria-expanded', 'false');
            if (assistantActionsEl) assistantActionsEl.classList.remove('is-muted');
            assistantToggleEl.focus();
        };

        assistantToggleEl.addEventListener('click', function (event) {
            event.stopPropagation();
            if (assistantPanelEl.classList.contains('is-open')) {
                assistantClose();
            } else {
                assistantOpen();
            }
        });

        if (assistantCloseEl) {
            assistantCloseEl.addEventListener('click', assistantClose);
        }

        document.addEventListener('click', function (event) {
            if (!assistantPanelEl.classList.contains('is-open')) return;
            if (assistantPanelEl.contains(event.target) || assistantToggleEl.contains(event.target)) return;
            assistantClose();
        });

        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && assistantPanelEl.classList.contains('is-open')) {
                assistantClose();
            }
        });

        if (assistantFormEl) {
            assistantFormEl.addEventListener('submit', function (event) {
                event.preventDefault();
                assistantAsk(assistantInputEl ? assistantInputEl.value : '');
            });
        }

        if (assistantSuggestionsEl) {
            assistantSuggestionsEl.querySelectorAll('.assistant-chip').forEach(function (chipEl) {
                chipEl.addEventListener('click', function () {
                    assistantAsk(chipEl.getAttribute('data-question'));
                });
            });
        }
    }
});