(function(){
  const getNumber = (id) => {
    const el = document.getElementById(id);
    if(!el) return 0;
    const value = parseFloat(String(el.value).trim());
    return Number.isFinite(value) && value >= 0 ? value : 0;
  };

  const setText = (id, text) => {
    const el = document.getElementById(id);
    if(el) el.textContent = text;
  };

  const formatKg = (kg) => `${kg.toFixed(2)} kg CO₂e`;

  const state = {
    useMetric: false
  };

  const el = {
    unitToggle: document.getElementById('unitToggle'),
    // unit labels
    unitLabelImperial: document.getElementById('unitLabelImperial'),
    unitLabelMetric: document.getElementById('unitLabelMetric'),
    // transport unit indicators
    milesDrivenUnit: document.getElementById('milesDrivenUnit'),
    carEfficiencyUnit: document.getElementById('carEfficiencyUnit'),
    busMilesUnit: document.getElementById('busMilesUnit'),
    railMilesUnit: document.getElementById('railMilesUnit'),
    shortFlightMilesUnit: document.getElementById('shortFlightMilesUnit'),
    longFlightMilesUnit: document.getElementById('longFlightMilesUnit'),
    // buttons
    calculateBtn: document.getElementById('calculateBtn'),
    resetBtn: document.getElementById('resetBtn')
  };

  const convertUiUnits = (toMetric) => {
    const distanceIds = ['milesDriven','busMiles','railMiles','shortFlightMiles','longFlightMiles'];
    const efficiencyId = 'carEfficiency';

    if(toMetric){
      // mi -> km (x 1.60934), mpg -> L/100km (235.215 / mpg)
      distanceIds.forEach(id => {
        const el = document.getElementById(id);
        if(!el) return;
        const v = getNumber(id);
        el.value = v ? (v * 1.60934).toFixed(2) : '';
      });
      const eff = getNumber(efficiencyId);
      const effEl = document.getElementById(efficiencyId);
      effEl.value = eff ? (235.215 / eff).toFixed(2) : '';
      el.milesDrivenUnit.textContent = 'km';
      el.busMilesUnit.textContent = 'km';
      el.railMilesUnit.textContent = 'km';
      el.shortFlightMilesUnit.textContent = 'km';
      el.longFlightMilesUnit.textContent = 'km';
      el.carEfficiencyUnit.textContent = 'L/100km';
      el.unitLabelImperial.classList.add('muted');
      el.unitLabelMetric.classList.remove('muted');
    } else {
      // km -> mi (/ 1.60934), L/100km -> mpg (235.215 / L100)
      distanceIds.forEach(id => {
        const el = document.getElementById(id);
        if(!el) return;
        const v = getNumber(id);
        el.value = v ? (v / 1.60934).toFixed(2) : '';
      });
      const effL100 = getNumber(efficiencyId);
      const effEl = document.getElementById(efficiencyId);
      effEl.value = effL100 ? (235.215 / effL100).toFixed(2) : '';
      el.milesDrivenUnit.textContent = 'miles';
      el.busMilesUnit.textContent = 'miles';
      el.railMilesUnit.textContent = 'miles';
      el.shortFlightMilesUnit.textContent = 'miles';
      el.longFlightMilesUnit.textContent = 'miles';
      el.carEfficiencyUnit.textContent = 'mpg';
      el.unitLabelMetric.classList.add('muted');
      el.unitLabelImperial.classList.remove('muted');
    }
  };

  const readFactors = () => ({
    gasolinePerGallon: getNumber('factorGasolinePerGallon') || 8.887,
    busPerMile: getNumber('factorBusPerMile') || 0.089,
    railPerMile: getNumber('factorRailPerMile') || 0.041,
    shortFlightPerMile: getNumber('factorShortFlightPerMile') || 0.254,
    longFlightPerMile: getNumber('factorLongFlightPerMile') || 0.150,
    electricityPerKwh: getNumber('factorElectricityPerKwh') || 0.4,
    meatPerServing: getNumber('factorMeatPerServing') || 3.0,
    dairyPerServing: getNumber('factorDairyPerServing') || 0.5,
    wastePerKg: getNumber('factorWastePerKg') || 2.5
  });

  const calculate = () => {
    const useMetric = state.useMetric;
    const f = readFactors();

    // Transportation inputs
    let carDistance = getNumber('milesDriven');
    let busDistance = getNumber('busMiles');
    let railDistance = getNumber('railMiles');
    let shortFlightDistance = getNumber('shortFlightMiles');
    let longFlightDistance = getNumber('longFlightMiles');
    let carEfficiency = getNumber('carEfficiency');

    // Convert metric inputs to miles and mpg for calculation
    if(useMetric){
      carDistance = carDistance / 1.60934; // km -> miles
      busDistance = busDistance / 1.60934;
      railDistance = railDistance / 1.60934;
      shortFlightDistance = shortFlightDistance / 1.60934;
      longFlightDistance = longFlightDistance / 1.60934;
      if(carEfficiency > 0){
        // L/100km -> mpg
        carEfficiency = 235.215 / carEfficiency;
      }
    }

    const gallonsUsed = carEfficiency > 0 ? (carDistance / carEfficiency) : 0;
    const carKg = gallonsUsed * f.gasolinePerGallon;
    const busKg = busDistance * f.busPerMile;
    const railKg = railDistance * f.railPerMile;
    const shortFlightKg = shortFlightDistance * f.shortFlightPerMile;
    const longFlightKg = longFlightDistance * f.longFlightPerMile;
    const transportKg = carKg + busKg + railKg + shortFlightKg + longFlightKg;

    // Electricity inputs
    const kwh = getNumber('kwh');
    const renewablePercent = Math.min(100, Math.max(0, getNumber('renewablePercent')));
    const effectiveKwhShare = (100 - renewablePercent) / 100; // portion with grid factor
    const electricityKg = kwh * f.electricityPerKwh * effectiveKwhShare;

    // Food inputs (weekly -> monthly)
    const meatServings = getNumber('meatServings');
    const dairyServings = getNumber('dairyServings');
    const foodWasteKg = getNumber('foodWasteKg');
    const weeksPerMonth = 52 / 12; // ~4.3333
    const foodKg = (meatServings * f.meatPerServing + dairyServings * f.dairyPerServing) * weeksPerMonth + (foodWasteKg * f.wastePerKg * weeksPerMonth);

    const totalMonthly = transportKg + electricityKg + foodKg;
    const totalAnnual = totalMonthly * 12;

    setText('resTransport', `${transportKg.toFixed(2)} kg CO₂e/mo`);
    setText('resElectricity', `${electricityKg.toFixed(2)} kg CO₂e/mo`);
    setText('resFood', `${foodKg.toFixed(2)} kg CO₂e/mo`);
    setText('resTotalMonthly', formatKg(totalMonthly));
    setText('resTotalAnnual', formatKg(totalAnnual));
  };

  // Wire up events
  el.unitToggle.addEventListener('change', (e) => {
    state.useMetric = !!e.target.checked;
    convertUiUnits(state.useMetric);
  });

  el.calculateBtn.addEventListener('click', () => {
    calculate();
  });

  el.resetBtn.addEventListener('click', () => {
    // allow browser to clear, then reset results
    setTimeout(() => {
      state.useMetric = false;
      el.unitToggle.checked = false;
      convertUiUnits(false);
      setText('resTransport','0.00 kg CO₂e/mo');
      setText('resElectricity','0.00 kg CO₂e/mo');
      setText('resFood','0.00 kg CO₂e/mo');
      setText('resTotalMonthly','0.00 kg CO₂e');
      setText('resTotalAnnual','0.00 kg CO₂e');
    }, 0);
  });
})();


