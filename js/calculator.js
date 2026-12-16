(() => {
  "use strict";

  function initializeCalculator() {
    const form = document.getElementById("feedbackForm");
    if (!form) {
      return;
    }
    if (form.dataset.calculatorInitialized === "true") {
      return;
    }
    form.dataset.calculatorInitialized = "true";
    form.dataset.calculatorValid = "false";

    const elements = {
      product: document.getElementById("product"),
      length: document.getElementById("length"),
      beadStandard: document.getElementById("bead-standard"),
      beadPremium: document.getElementById("bead-premium"),
      complexitySimple: document.getElementById("complexity-simple"),
      complexityMedium: document.getElementById("complexity-medium"),
      complexityHigh: document.getElementById("complexity-high"),
      decor: document.getElementById("additional-decor"),
      quantity: document.getElementById("quantity"),
      decrease: document.getElementById("quantity-decrease"),
      increase: document.getElementById("quantity-increase"),
      totalPrice: document.getElementById("total-price"),
      resultQuantity: document.getElementById("result-quantity"),
      itemPrice: document.getElementById("item-price"),
      totalPriceValue: document.getElementById("total-price-value")
    };

    const requiredElements = [
      elements.product,
      elements.length,
      elements.quantity,
      elements.totalPrice,
      elements.resultQuantity,
      elements.itemPrice,
      elements.totalPriceValue
    ];

    if (requiredElements.some((element) => !element)) {
      return;
    }

    const config = {
      lengthRanges: {
        Ґердан: { min: 5, max: 100, baseLength: 45, pricePerCm: 20 },
        Кольє: { min: 5, max: 100, baseLength: 40, pricePerCm: 15 },
        Чокер: { min: 5, max: 100, baseLength: 32, pricePerCm: 12 },
        Браслет: { min: 5, max: 100, baseLength: 18, pricePerCm: 10 }
      },
      maxQuantity: 20,
      currency: "₴",
      basePrices: {
        Ґердан: 1100,
        Кольє: 850,
        Чокер: 550,
        Браслет: 400
      },
      beadMultipliers: {
        Стандартний: 1,
        Преміальний: 1.2
      },
      complexityMultipliers: {
        Проста: 1,
        Середня: 1.25,
        Складна: 1.5
      },
      decorPrice: 100
    };

    const allowedProducts = new Set(["Ґердан", "Кольє", "Чокер", "Браслет"]);
    const allowedBeadTypes = new Set(["Стандартний", "Преміальний"]);
    const allowedComplexities = new Set(["Проста", "Середня", "Складна"]);

    function isFiniteNonNegativeNumber(value) {
      return typeof value === "number" &&
        Number.isFinite(value) &&
        !Number.isNaN(value) &&
        value >= 0;
    }

    function parseInteger(value) {
      if (typeof value !== "string" || value.trim() === "") {
        return null;
      }

      const number = Number(value);
      if (!Number.isFinite(number) || Number.isNaN(number) || !Number.isInteger(number)) {
        return null;
      }

      return number;
    }

    function setFieldError(field, errorId, message) {
      const errorElement = document.getElementById(errorId);
      if (field) {
        field.setAttribute("aria-invalid", message ? "true" : "false");
      }
      if (errorElement) {
        errorElement.textContent = message;
      }
      return !message;
    }

    function setRadioError(radios, errorId, message) {
      radios.forEach((radio) => {
        if (radio) {
          radio.setAttribute("aria-invalid", message ? "true" : "false");
        }
      });

      const errorElement = document.getElementById(errorId);
      if (errorElement) {
        errorElement.textContent = message;
      }

      return !message;
    }

    function getSelectedRadio(radios) {
      const selected = radios.find((radio) => radio && radio.checked);
      return selected ? selected.value : null;
    }

    function setResultUnavailable() {
      elements.totalPrice.textContent = "Вартість уточнюється";
      elements.itemPrice.textContent = "Не розраховано";
      elements.totalPriceValue.textContent = "Не розраховано";
    }

    function setConfigurationUnavailable() {
      elements.totalPrice.textContent = "Тарифи очікують затвердження";
      elements.itemPrice.textContent = "Очікує затвердження";
      elements.totalPriceValue.textContent = "Очікує затвердження";
    }

    function formatQuantity(quantity) {
      const lastTwoDigits = quantity % 100;
      const lastDigit = quantity % 10;

      if (lastTwoDigits >= 11 && lastTwoDigits <= 14) {
        return `${quantity} виробів`;
      }
      if (lastDigit === 1) {
        return `${quantity} виріб`;
      }
      if (lastDigit >= 2 && lastDigit <= 4) {
        return `${quantity} вироби`;
      }
      return `${quantity} виробів`;
    }

    function formatPrice(price) {
      if (!isFiniteNonNegativeNumber(price)) {
        return null;
      }

      return `${new Intl.NumberFormat("uk-UA", {
        maximumFractionDigits: 0,
        minimumFractionDigits: 0
      }).format(price)} ${config.currency}`;
    }

    function updateLengthRange() {
      const range = config.lengthRanges[elements.product.value];
      if (!range) {
        return false;
      }

      elements.length.min = String(range.min);
      elements.length.max = String(range.max);

      const hint = document.getElementById("length-hint");
      if (hint) {
        hint.textContent =
          `Допустима довжина: від ${range.min} до ${range.max} см. Базова довжина: ${range.baseLength} см.`;
      }

      return true;
    }

    function validateProduct() {
      if (!allowedProducts.has(elements.product.value)) {
        setFieldError(elements.product, "product-error", "Оберіть коректний тип виробу.");
        return null;
      }

      setFieldError(elements.product, "product-error", "");
      return elements.product.value;
    }

    function validateLength(product) {
      const range = config.lengthRanges[product];
      if (!range) {
        setFieldError(elements.length, "length-error", "Спочатку оберіть коректний тип виробу.");
        return null;
      }

      const rawValue = elements.length.value;

      if (rawValue.trim() === "") {
        setFieldError(elements.length, "length-error", "Вкажіть довжину виробу.");
        return null;
      }

      const length = parseInteger(rawValue);
      if (length === null) {
        setFieldError(elements.length, "length-error", "Введіть ціле число довжини.");
        return null;
      }

      if (length < range.min || length > range.max) {
        setFieldError(
          elements.length,
          "length-error",
          `Введіть довжину від ${range.min} до ${range.max} см.`
        );
        return null;
      }

      setFieldError(elements.length, "length-error", "");
      return length;
    }

    function validateBeadType() {
      const radios = [elements.beadStandard, elements.beadPremium];
      const beadType = getSelectedRadio(radios);

      if (!allowedBeadTypes.has(beadType)) {
        setRadioError(radios, "bead-type-error", "Оберіть тип бісеру.");
        return null;
      }

      setRadioError(radios, "bead-type-error", "");
      return beadType;
    }

    function validateComplexity() {
      const radios = [
        elements.complexitySimple,
        elements.complexityMedium,
        elements.complexityHigh
      ];
      const complexity = getSelectedRadio(radios);

      if (!allowedComplexities.has(complexity)) {
        setRadioError(radios, "complexity-error", "Оберіть складність плетіння.");
        return null;
      }

      setRadioError(radios, "complexity-error", "");
      return complexity;
    }

    function validateQuantity() {
      const rawValue = elements.quantity.value;
      if (rawValue.trim() === "") {
        setFieldError(elements.quantity, "quantity-error", "Вкажіть кількість виробів.");
        return null;
      }

      const quantity = parseInteger(rawValue);
      if (quantity === null) {
        setFieldError(elements.quantity, "quantity-error", "Кількість має бути цілим числом.");
        return null;
      }

      if (quantity < 1) {
        setFieldError(elements.quantity, "quantity-error", "Кількість має бути не менше 1.");
        return null;
      }

      if (quantity > config.maxQuantity) {
        setFieldError(
          elements.quantity,
          "quantity-error",
          `Кількість не може перевищувати ${config.maxQuantity}.`
        );
        return null;
      }

      setFieldError(elements.quantity, "quantity-error", "");
      return quantity;
    }

    function validateCalculationInputs() {
      if (!updateLengthRange()) {
        setFieldError(elements.product, "product-error", "Оберіть коректний тип виробу.");
        setResultUnavailable();
        return null;
      }

      const product = validateProduct();
      const length = validateLength(product);
      const beadType = validateBeadType();
      const complexity = validateComplexity();
      const quantity = validateQuantity();

      if (product === null ||
          length === null ||
          beadType === null ||
          complexity === null ||
          quantity === null) {
        setResultUnavailable();
        return null;
      }

      return {
        product,
        length,
        beadType,
        complexity,
        decor: Boolean(elements.decor && elements.decor.checked),
        quantity
      };
    }

    function hasFinitePrices() {
      return config.basePrices !== null &&
        config.beadMultipliers !== null &&
        config.complexityMultipliers !== null &&
        config.decorPrice !== null &&
        isFiniteNonNegativeNumber(config.decorPrice) &&
        Object.values(config.basePrices).every(isFiniteNonNegativeNumber) &&
        Object.values(config.beadMultipliers).every(isFiniteNonNegativeNumber) &&
        Object.values(config.complexityMultipliers).every(isFiniteNonNegativeNumber) &&
        Object.values(config.lengthRanges).every((range) =>
          isFiniteNonNegativeNumber(range.baseLength) &&
          isFiniteNonNegativeNumber(range.pricePerCm) &&
          Number.isInteger(range.min) &&
          Number.isInteger(range.max)
        );
    }

    function calculatePrice(values) {
      if (!hasFinitePrices()) {
        return null;
      }

      const basePrice = config.basePrices[values.product];
      const beadMultiplier = config.beadMultipliers[values.beadType];
      const complexityMultiplier =
        config.complexityMultipliers[values.complexity];

      if (!isFiniteNonNegativeNumber(basePrice) ||
          !isFiniteNonNegativeNumber(beadMultiplier) ||
          !isFiniteNonNegativeNumber(complexityMultiplier)) {
        return null;
      }

      const lengthRange = config.lengthRanges[values.product];
      const extraLengthPrice =
        Math.max(0, values.length - lengthRange.baseLength) *
        lengthRange.pricePerCm;
      const decorPrice = values.decor ? config.decorPrice : 0;
      const rawItemPrice =
        (basePrice + extraLengthPrice + decorPrice) *
        beadMultiplier *
        complexityMultiplier;

      if (!isFiniteNonNegativeNumber(rawItemPrice) ||
          !isFiniteNonNegativeNumber(extraLengthPrice)) {
        return null;
      }

      const itemPrice = Math.round(rawItemPrice);
      const totalPrice = Math.round(rawItemPrice * values.quantity);
      if (!isFiniteNonNegativeNumber(totalPrice)) {
        return null;
      }

      return { itemPrice, totalPrice };
    }

    function recalculate() {
      const values = validateCalculationInputs();
      elements.resultQuantity.textContent = values
        ? formatQuantity(values.quantity)
        : "Не розраховано";

      if (!values) {
        form.dataset.calculatorValid = "false";
        setResultUnavailable();
        return null;
      }

      if (!hasFinitePrices()) {
        form.dataset.calculatorValid = "false";
        setConfigurationUnavailable();
        return null;
      }

      const prices = calculatePrice(values);
      if (!prices) {
        form.dataset.calculatorValid = "false";
        setConfigurationUnavailable();
        return null;
      }

      const itemPriceText = formatPrice(prices.itemPrice);
      const totalPriceText = formatPrice(prices.totalPrice);
      if (!itemPriceText || !totalPriceText) {
        form.dataset.calculatorValid = "false";
        setResultUnavailable();
        return null;
      }

      form.dataset.calculatorValid = "true";
      elements.itemPrice.textContent = itemPriceText;
      elements.totalPriceValue.textContent = totalPriceText;
      elements.totalPrice.textContent = totalPriceText;

      return prices;
    }

    function changeQuantity(delta) {
      const current = parseInteger(elements.quantity.value);
      const next = current === null ? 1 : current + delta;
      elements.quantity.value = String(
        Math.max(1, Math.min(config.maxQuantity, next))
      );
      recalculate();
    }

    elements.product.addEventListener("change", recalculate);
    elements.length.addEventListener("input", recalculate);
    elements.length.addEventListener("change", recalculate);
    elements.beadStandard?.addEventListener("change", recalculate);
    elements.beadPremium?.addEventListener("change", recalculate);
    elements.complexitySimple?.addEventListener("change", recalculate);
    elements.complexityMedium?.addEventListener("change", recalculate);
    elements.complexityHigh?.addEventListener("change", recalculate);
    elements.decor?.addEventListener("change", recalculate);
    elements.quantity.addEventListener("input", recalculate);
    elements.quantity.addEventListener("change", recalculate);
    elements.decrease?.addEventListener("click", () => changeQuantity(-1));
    elements.increase?.addEventListener("click", () => changeQuantity(1));

    form.addEventListener("submit", (event) => {
      const prices = recalculate();
      if (!prices) {
        event.preventDefault();
        return;
      }
    }, true);

    updateLengthRange();
    recalculate();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeCalculator, { once: true });
  } else {
    initializeCalculator();
  }
})();
