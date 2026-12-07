(function () {
  'use strict';

  const whatsappNumber = '27680199182';
  const defaultMessage = "Hi Oratile, I'd like to get in touch with Structio.";
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.js-wa').forEach(function (link) {
    const message = link.dataset.waText || defaultMessage;
    link.href = 'https://wa.me/' + whatsappNumber + '?text=' + encodeURIComponent(message);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.addEventListener('click', function () {
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'generate_lead', {
          method: 'whatsapp',
          event_category: 'engagement'
        });
      }
    });
  });

  const phone = document.querySelector('.phone');
  if (phone) {
    const bubbles = phone.querySelectorAll('.chat-bubble');
    bubbles.forEach(function (bubble, index) {
      bubble.style.setProperty('--chat-index', index);
    });

    let chatShown = false;
    function showChat(showImmediately) {
      if (showImmediately) phone.classList.add('chat-complete');
      if (chatShown) return;
      chatShown = true;
      phone.classList.add('chat-visible');
    }

    if (reducedMotion || !('IntersectionObserver' in window)) {
      showChat(true);
    } else {
      const chatObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            showChat();
            chatObserver.disconnect();
          }
        });
      }, { threshold: 0.2 });
      chatObserver.observe(phone);
      window.setTimeout(function () {
        showChat(true);
      }, 6000);
    }
  }

  const timelineSteps = document.querySelectorAll('.timeline-step');
  if ('IntersectionObserver' in window) {
    const timelineObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) entry.target.classList.add('is-active');
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    timelineSteps.forEach(function (step) {
      timelineObserver.observe(step);
    });
  } else {
    timelineSteps.forEach(function (step) {
      step.classList.add('is-active');
    });
  }

  const leads = document.getElementById('leads');
  const after = document.getElementById('after');
  const lost = document.getElementById('lost');
  const closeRate = document.getElementById('close');
  const commission = document.getElementById('commission');

  function formatRand(value) {
    return 'R' + Math.round(value).toLocaleString('en-US');
  }

  function updateCalculator() {
    if (!leads || !after || !lost || !closeRate || !commission) return;

    const leadCount = Number(leads.value);
    const afterShare = Number(after.value) / 100;
    const lostShare = Number(lost.value) / 100;
    const closeShare = Number(closeRate.value) / 100;
    const commissionValue = Math.max(1, Number(commission.value) || 1);
    const leadsLost = leadCount * afterShare * lostShare;
    const monthly = leadsLost * closeShare * commissionValue;
    const yearly = monthly * 12;

    document.getElementById('leads-value').textContent = leadCount;
    document.getElementById('after-value').textContent = after.value + '%';
    document.getElementById('lost-value').textContent = lost.value + '%';
    document.getElementById('close-value').textContent = closeRate.value + '%';
    document.getElementById('year-total').textContent = formatRand(yearly);
    document.getElementById('month-total').textContent = formatRand(monthly);
    document.getElementById('leads-lost').textContent = leadsLost < 10
      ? leadsLost.toFixed(1)
      : Math.round(leadsLost).toString();

    const breakEvenMonths = commissionValue / 4950;
    document.getElementById('break-even').textContent = breakEvenMonths >= 1.5
      ? Math.floor(breakEvenMonths) + ' months'
      : 'month';
  }

  [leads, after, lost, closeRate, commission].forEach(function (input) {
    if (input) input.addEventListener('input', updateCalculator);
  });
  updateCalculator();

  const auditForm = document.getElementById('audit-form');
  if (auditForm) {
    const nameField = document.getElementById('audit-name');
    const agencyField = document.getElementById('audit-agency');
    const listingField = document.getElementById('audit-url');
    const errorMessage = document.getElementById('form-error');

    auditForm.addEventListener('submit', function (event) {
      event.preventDefault();
      const fields = [nameField, agencyField, listingField];
      let isValid = true;

      fields.forEach(function (field) {
        const valid = field.value.trim() !== '' && field.validity.valid;
        field.setAttribute('aria-invalid', String(!valid));
        if (!valid) isValid = false;
      });

      if (!isValid) {
        errorMessage.textContent = 'Please enter your name, agency and a valid listing URL.';
        fields.find(function (field) {
          return field.getAttribute('aria-invalid') === 'true';
        }).focus();
        return;
      }

      errorMessage.textContent = '';
      const message = "Hi Oratile, I'd like a free lead-leak audit.\nName: " +
        nameField.value.trim() + '\nAgency: ' + agencyField.value.trim() +
        '\nListing: ' + listingField.value.trim();
      const whatsappUrl = 'https://wa.me/' + whatsappNumber + '?text=' + encodeURIComponent(message);
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'generate_lead', {
          method: 'lead_audit_whatsapp',
          event_category: 'lead_generation'
        });
      }
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    });

    [nameField, agencyField, listingField].forEach(function (field) {
      field.addEventListener('input', function () {
        if (field.getAttribute('aria-invalid') === 'true' &&
            field.value.trim() !== '' && field.validity.valid) {
          field.setAttribute('aria-invalid', 'false');
        }
      });
    });
  }
})();
