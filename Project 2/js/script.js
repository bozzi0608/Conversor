(() => {
  const categoryEl = document.getElementById("category");
  const fromUnitEl = document.getElementById("fromUnit");
  const toUnitEl = document.getElementById("toUnit");
  const fromValueEl = document.getElementById("fromValue");
  const toValueEl = document.getElementById("toValue");
  const swapBtn = document.getElementById("swapBtn");
  const hintEl = document.getElementById("hint");

  const UNITS = {
    length: {
      label: "Longitud",
      units: {
        m:  { name: "Metro (m)", factorToBase: 1 },
        km: { name: "Kilómetro (km)", factorToBase: 1000 },
        cm: { name: "Centímetro (cm)", factorToBase: 0.01 },
        mm: { name: "Milímetro (mm)", factorToBase: 0.001 },
        mi: { name: "Milla (mi)", factorToBase: 1609.344 },
        ft: { name: "Pie (ft)", factorToBase: 0.3048 },
        in: { name: "Pulgada (in)", factorToBase: 0.0254 }
      },
      type: "linear",
      base: "m"
    },
    weight: {
      label: "Peso",
      units: {
        kg: { name: "Kilogramo (kg)", factorToBase: 1 },
        g:  { name: "Gramo (g)", factorToBase: 0.001 },
        mg: { name: "Miligramo (mg)", factorToBase: 0.000001 },
        lb: { name: "Libra (lb)", factorToBase: 0.45359237 },
        oz: { name: "Onza (oz)", factorToBase: 0.028349523125 }
      },
      type: "linear",
      base: "kg"
    },
    temperature: {
      label: "Temperatura",
      units: {
        c: { name: "Celsius (°C)" },
        f: { name: "Fahrenheit (°F)" },
        k: { name: "Kelvin (K)" }
      },
      type: "temperature"
    }
  };

  function fillUnitSelect(selectEl, categoryKey) {
    const { units } = UNITS[categoryKey];
    selectEl.innerHTML = "";

    for (const [key, meta] of Object.entries(units)) {
      const opt = document.createElement("option");
      opt.value = key;
      opt.textContent = meta.name;
      selectEl.appendChild(opt);
    }
  }

  function setDefaultUnits(categoryKey) {
    if (categoryKey === "length") {
      fromUnitEl.value = "m";
      toUnitEl.value = "km";
    } else if (categoryKey === "weight") {
      fromUnitEl.value = "kg";
      toUnitEl.value = "lb";
    } else {
      fromUnitEl.value = "c";
      toUnitEl.value = "f";
    }
  }

  function parseNumber(input) {
    const normalized = input.trim().replace(",", ".");
    if (normalized === "" || normalized === "-" || normalized === ".") return { ok: false };
    const n = Number(normalized);
    if (!Number.isFinite(n)) return { ok: false };
    return { ok: true, value: n };
  }

  function formatNumber(n) {
    const rounded = Math.round((n + Number.EPSILON) * 1e10) / 1e10;
    return String(rounded);
  }

  function convertLinear(value, fromKey, toKey, categoryKey) {
    const units = UNITS[categoryKey].units;
    const fromFactor = units[fromKey].factorToBase;
    const toFactor = units[toKey].factorToBase;
    const baseValue = value * fromFactor;
    return baseValue / toFactor;
  }

  function toKelvin(value, unitKey) {
    if (unitKey === "k") return value;
    if (unitKey === "c") return value + 273.15;
    return (value - 32) * (5 / 9) + 273.15;
  }

  function fromKelvin(kelvin, unitKey) {
    if (unitKey === "k") return kelvin;
    if (unitKey === "c") return kelvin - 273.15;

    return (kelvin - 273.15) * (9 / 5) + 32;
  }

  function convertTemperature(value, fromKey, toKey) {
    const k = toKelvin(value, fromKey);
    return fromKelvin(k, toKey);
  }

  function updateHint(categoryKey) {
    if (categoryKey === "temperature") {
      hintEl.textContent = "Tip: acepta coma o punto para decimales. Ej: 36,5";
    } else {
      hintEl.textContent = "Tip: escribe un valor y se convertirá automáticamente.";
    }
  }

  function convert() {
    const categoryKey = categoryEl.value;
    const fromKey = fromUnitEl.value;
    const toKey = toUnitEl.value;

    const parsed = parseNumber(fromValueEl.value);
    if (!parsed.ok) {
      toValueEl.value = "";
      return;
    }

    let out;
    if (UNITS[categoryKey].type === "temperature") {
      out = convertTemperature(parsed.value, fromKey, toKey);
    } else {
      out = convertLinear(parsed.value, fromKey, toKey, categoryKey);
    }

    toValueEl.value = formatNumber(out);
  }

  function swapUnits() {
    const a = fromUnitEl.value;
    fromUnitEl.value = toUnitEl.value;
    toUnitEl.value = a;
    convert();
  }

  categoryEl.addEventListener("change", () => {
    const cat = categoryEl.value;
    fillUnitSelect(fromUnitEl, cat);
    fillUnitSelect(toUnitEl, cat);
    setDefaultUnits(cat);
    updateHint(cat);
    convert();
  });

  fromUnitEl.addEventListener("change", convert);
  toUnitEl.addEventListener("change", convert);
  fromValueEl.addEventListener("input", convert);
  swapBtn.addEventListener("click", swapUnits);

  const initial = categoryEl.value;
  fillUnitSelect(fromUnitEl, initial);
  fillUnitSelect(toUnitEl, initial);
  setDefaultUnits(initial);
  updateHint(initial);
  convert();
})();
