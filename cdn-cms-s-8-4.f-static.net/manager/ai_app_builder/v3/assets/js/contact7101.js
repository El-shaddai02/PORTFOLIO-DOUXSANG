// Explain: Contact form validation and submission via the MessagesSystem helper.
document.addEventListener('DOMContentLoaded', function () {
    var formEl = document.getElementById('contactForm');
    if (!formEl) return;

    var feedbackEl = document.getElementById('contactFeedback');
    var submitEl = document.getElementById('contactSubmit');
    var nameEl = document.getElementById('c-name');
    var emailEl = document.getElementById('c-email');
    var phoneEl = document.getElementById('c-phone');
    var subjectEl = document.getElementById('c-subject');
    var messageEl = document.getElementById('c-message');

    function showFeedback(textVal, stateVal) {
        if (!feedbackEl) return;
        feedbackEl.classList.remove('form-feedback--success', 'form-feedback--error');
        feedbackEl.textContent = textVal;
        if (stateVal === 'success') feedbackEl.classList.add('form-feedback--success');
        if (stateVal === 'error') feedbackEl.classList.add('form-feedback--error');
    }

    formEl.addEventListener('submit', function (event) {
        event.preventDefault();

        var nameVal = nameEl ? nameEl.value.trim() : '';
        var emailVal = emailEl ? emailEl.value.trim() : '';
        var phoneVal = phoneEl ? phoneEl.value.trim() : '';
        var subjectVal = subjectEl ? subjectEl.value : '';
        var messageVal = messageEl ? messageEl.value.trim() : '';

        showFeedback('', '');

        if (!nameVal || !emailVal || !messageVal) {
            showFeedback("Merci de renseigner votre nom, votre email et votre message.", 'error');
            return;
        }

        var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        if (!emailPattern.test(emailVal)) {
            showFeedback("Merci de saisir une adresse email valide.", 'error');
            return;
        }

        if (submitEl) submitEl.disabled = true;

        window.MessagesSystem.submit([
            { label: 'Nom complet', value: nameVal, type: 'text' },
            { label: 'Email', value: emailVal, type: 'email' },
            { label: 'Téléphone / WhatsApp', value: phoneVal, type: 'tel' },
            { label: 'Sujet', value: subjectVal, type: 'select' },
            { label: 'Message', value: messageVal, type: 'textarea' }
        ], formEl).then(function (response) {
            if (response && response.success) {
                formEl.reset();
                showFeedback("Merci ! Votre message est bien envoyé. Je vous réponds très vite.", 'success');
            } else {
                showFeedback("L'envoi a échoué. Réessayez ou écrivez-moi sur WhatsApp au +242 06 569 3606.", 'error');
            }
        }).catch(function () {
            showFeedback("Connexion impossible. Réessayez ou écrivez-moi sur WhatsApp au +242 06 569 3606.", 'error');
        }).finally(function () {
            if (submitEl) submitEl.disabled = false;
        });
    });
});