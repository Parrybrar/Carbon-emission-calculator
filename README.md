# Carbon Emission Calculator

A lightweight, client-side calculator to estimate personal carbon emissions across transportation, electricity, and food habits.

## Features

- Unit toggle: Imperial (mi, mpg) and Metric (km, L/100km)
- Adjustable emission factors (with sensible defaults)
- Monthly and annual totals with category breakdown
- Responsive, accessible UI

## How to Use

1. Open `index.html` in a browser.
2. Enter your typical monthly transportation and electricity usage.
3. Enter weekly food habits (servings and waste); these are converted to monthly.
4. Optionally adjust emission factors in the Advanced section.
5. Click Calculate to see results.

## Default Emission Factors (editable)

- Car gasoline: 8.887 kg CO₂e per gallon
- Bus: 0.089 kg CO₂e per passenger-mile
- Rail: 0.041 kg CO₂e per passenger-mile
- Short-haul flight: 0.254 kg CO₂e per passenger-mile
- Long-haul flight: 0.150 kg CO₂e per passenger-mile
- Electricity: 0.40 kg CO₂e per kWh (adjusted by renewable share)
- Meat: 3.0 kg CO₂e per serving
- Dairy: 0.5 kg CO₂e per serving
- Food waste: 2.5 kg CO₂e per kg

These are approximate, blended values from public sources and may vary by region and methodology. Adjust them to match authoritative sources for your context.

## Notes

- Flights are approximate and highly sensitive to distance, load factor, and radiative forcing. Consider refining with route-specific calculators when precision is needed.
- Electricity intensity varies by grid and time-of-use. If your utility provides an hourly or monthly average, prefer that value.

## Development

No build step required. Files:

- `index.html` — markup and layout
- `styles.css` — styling
- `script.js` — calculator logic


