/* js/main.js */
/* Фильтры каталога туров: без библиотек и без сборки.
   Разметка карточек хранит условия в data-атрибутах:
   data-type — тип поездки, data-duration — число дней,
   data-months — месяцы заездов (2025-06 и т. п.). */
(function () {
  'use strict';

  var form = document.getElementById('filters');
  if (!form) {
    return;
  }

  var cards = Array.prototype.slice.call(document.querySelectorAll('[data-tour]'));
  var counter = document.getElementById('filters-count');
  var emptyState = document.getElementById('catalog-empty');
  var resetButton = document.getElementById('filters-reset');
  var monthSelect = form.querySelector('select[name="month"]');

  function checkedValues(name) {
    return Array.prototype.slice
      .call(form.querySelectorAll('input[name="' + name + '"]:checked'))
      .map(function (input) { return input.value; });
  }

  function setChecked(name, values) {
    Array.prototype.forEach.call(form.querySelectorAll('input[name="' + name + '"]'), function (input) {
      input.checked = values.indexOf(input.value) !== -1;
    });
  }

  function readFromUrl() {
    var params;
    try {
      params = new URLSearchParams(window.location.search);
    } catch (error) {
      return;
    }
    setChecked('type', params.getAll('type'));
    setChecked('duration', params.getAll('duration'));
    if (monthSelect) {
      var month = params.get('month') || '';
      var known = Array.prototype.some.call(monthSelect.options, function (option) {
        return option.value === month;
      });
      monthSelect.value = known ? month : '';
    }
  }

  function writeToUrl(types, durations, month) {
    if (!window.history || typeof window.history.replaceState !== 'function') {
      return;
    }
    var params = new URLSearchParams();
    types.forEach(function (value) { params.append('type', value); });
    durations.forEach(function (value) { params.append('duration', value); });
    if (month) {
      params.set('month', month);
    }
    var query = params.toString();
    var url = window.location.pathname + (query ? '?' + query : '') + window.location.hash;
    try {
      window.history.replaceState(null, '', url);
    } catch (error) {
      /* file:// и очень старые браузеры — молча пропускаем */
    }
  }

  function splitAttribute(card, name) {
    return (card.getAttribute(name) || '').split(/\s+/).filter(Boolean);
  }

  function apply() {
    var types = checkedValues('type');
    var durations = checkedValues('duration');
    var month = monthSelect ? monthSelect.value : '';
    var visible = 0;

    cards.forEach(function (card) {
      var cardTypes = splitAttribute(card, 'data-type');
      var cardDurations = splitAttribute(card, 'data-duration');
      var cardMonths = splitAttribute(card, 'data-months');

      var matchesType = types.length === 0 || types.some(function (value) {
        return cardTypes.indexOf(value) !== -1;
      });
      var matchesDuration = durations.length === 0 || durations.some(function (value) {
        return cardDurations.indexOf(value) !== -1;
      });
      var matchesMonth = !month || cardMonths.indexOf(month) !== -1;

      var matches = matchesType && matchesDuration && matchesMonth;
      card.hidden = !matches;
      if (matches) {
        visible += 1;
      }
    });

    if (counter) {
      counter.textContent = 'Показано ' + visible + ' из ' + cards.length + ' туров';
    }
    if (emptyState) {
      emptyState.hidden = visible !== 0;
    }
    if (resetButton) {
      resetButton.disabled = types.length === 0 && durations.length === 0 && !month;
    }

    writeToUrl(types, durations, month);
  }

  form.addEventListener('change', apply);

  /* Submit не нужен: всё считается на клиенте. Блокируем переход,
     чтобы форма оставалась рабочей при нажатии Enter в поле. */
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    apply();
  });

  if (resetButton) {
    resetButton.addEventListener('click', function () {
      setChecked('type', []);
      setChecked('duration', []);
      if (monthSelect) {
        monthSelect.value = '';
      }
      apply();
      var firstInput = form.querySelector('input[name="type"]');
      if (firstInput) {
        firstInput.focus();
      }
    });
  }

  readFromUrl();
  form.hidden = false;
  apply();
})();
