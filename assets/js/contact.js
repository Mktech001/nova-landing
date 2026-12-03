/* ==========================================================================
   MK Tech — contact page: contact details and message composer
   The form does not post to a server. It opens WhatsApp or the email app.
   ========================================================================== */

(function () {
  'use strict';

  var MK = window.MK;
  var config = window.MK_CONFIG || {};

  var fallback = document.getElementById('contactFallback');
  var status = document.getElementById('cfStatus');
  var form = document.getElementById('contactForm');

  var hasChannel = false;

  /* ---------- Contact details ---------- */
  function showItem(id) {
    var item = document.getElementById(id);
    if (item) item.hidden = false;
  }

  if (config.whatsappNumber) {
    hasChannel = true;
    showItem('ciWhatsApp');
    var wa = document.getElementById('ciWhatsAppLink');
    if (wa) {
      wa.href = MK.waLink(config.whatsappNumber, 'Hello MK Tech, I would like to ask about your products.');
      wa.target = '_blank';
      wa.rel = 'noopener';
    }
  }

  if (config.email) {
    hasChannel = true;
    showItem('ciEmail');
    var email = document.getElementById('ciEmailLink');
    if (email) {
      email.href = 'mailto:' + config.email;
      email.textContent = config.email;
    }
  }

  if (config.phoneDisplay) {
    hasChannel = true;
    showItem('ciPhone');
    var phone = document.getElementById('ciPhoneLink');
    if (phone) {
      phone.href = 'tel:' + String(config.phoneDisplay).replace(/\s+/g, '');
      phone.textContent = config.phoneDisplay;
    }
  }

  if (config.address) {
    hasChannel = true;
    showItem('ciAddress');
    var address = document.getElementById('ciAddressText');
    if (address) address.textContent = config.address;
  }

  if (config.hours) {
    hasChannel = true;
    showItem('ciHours');
    var hours = document.getElementById('ciHoursText');
    if (hours) hours.textContent = config.hours;
  }

  if (fallback && hasChannel) fallback.hidden = true;

  /* ---------- Optional product prefill ---------- */
  var productId = MK.getParam('product');
  if (productId) {
    MK.loadJson('data/products.json')
      .then(function (raw) {
        var products = (Array.isArray(raw) ? raw : []).map(MK.normalizeProduct);
        var product = products.find(function (item) { return item.id === productId; });
        var subject = document.getElementById('cfSubject');
        var message = document.getElementById('cfMessage');

        if (subject && !subject.value) {
          subject.value = product
            ? 'Product enquiry: ' + product.name
            : 'Product enquiry';
        }
        if (message && !message.value) {
          message.value = product
            ? 'I am interested in ' + product.name + ' (listing ID: ' + product.id + '). Is it still available?'
            : 'I am interested in a product on your site (listing ID: ' + productId + '). Is it still available?';
        }
      })
      .catch(function () { /* keep the form usable without the lookup */ });
  }

  /* ---------- Form ---------- */
  function setError(input, errorEl, hasError) {
    if (input) input.setAttribute('aria-invalid', String(hasError));
    if (errorEl) errorEl.hidden = !hasError;
  }

  if (!form) return;

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (status) status.textContent = '';

    var nameInput = document.getElementById('cfName');
    var emailInput = document.getElementById('cfEmail');
    var messageInput = document.getElementById('cfMessage');
    var nameError = document.getElementById('cfNameError');
    var emailError = document.getElementById('cfEmailError');
    var messageError = document.getElementById('cfMessageError');

    var name = nameInput ? nameInput.value.trim() : '';
    var email = emailInput ? emailInput.value.trim() : '';
    var message = messageInput ? messageInput.value.trim() : '';
    var subjectInput = document.getElementById('cfSubject');
    var subject = subjectInput ? subjectInput.value.trim() : '';

    var nameInvalid = !name;
    var messageInvalid = !message;
    var emailInvalid = Boolean(email) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    setError(nameInput, nameError, nameInvalid);
    setError(messageInput, messageError, messageInvalid);
    setError(emailInput, emailError, emailInvalid);

    if (nameInvalid) {
      if (nameInput) nameInput.focus();
      return;
    }
    if (messageInvalid) {
      if (messageInput) messageInput.focus();
      return;
    }
    if (emailInvalid) {
      if (emailInput) emailInput.focus();
      return;
    }

    var lines = ['Hello MK Tech,', '', 'Name: ' + name];
    if (email) lines.push('Email: ' + email);
    if (subject) lines.push('Subject: ' + subject);
    lines.push('', message);
    var text = lines.join('\n');

    if (config.whatsappNumber) {
      var url = MK.waLink(config.whatsappNumber, text);
      if (status) {
        status.innerHTML = 'WhatsApp should open in a new tab. If it does not, ' +
          '<a href="' + url + '" target="_blank" rel="noopener">open WhatsApp</a>.';
      }
      window.open(url, '_blank', 'noopener');
      return;
    }

    if (config.email) {
      var mailto = 'mailto:' + config.email +
        '?subject=' + encodeURIComponent(subject || 'Website enquiry') +
        '&body=' + encodeURIComponent(text);
      if (status) status.textContent = 'Your email app should open with the message.';
      window.location.href = mailto;
      return;
    }

    if (status) {
      status.textContent = 'Messaging is not available yet. Please check back shortly.';
    }
  });
})();
