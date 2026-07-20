# Calculation Engine Reference

The calculation engine (`src/calculations.ts`) is the core of SolarCalcGT, providing accurate solar sizing based on user inputs and Bangladesh-specific environmental factors.

## 1. Load Calculations
- **Total Load (Watts)**: $P_{total} = \sum (quantity \times effective\_watt)$
  - `effective_watt` is the rated wattage for most appliances. For motor-based appliances (like water pumps), a $3\times$ surge multiplier is applied to account for high inrush currents during startup.
- **Running Load (Watts)**: $P_{running} = \sum (quantity \times rated\_watt)$
  - Used for battery sizing since the surge is only momentary.
- **Daily Energy (Wh)**: $E_{daily} = \sum (quantity \times rated\_watt \times hours\_per\_day)$

## 2. Inverter Sizing
- **Formula**: $Inverter\ Capacity = P_{total} \times 1.3$
- Includes a 30% safety margin for peak loads and future expansion. 
- The capacity is rounded up to the nearest standard inverter size (e.g., 600W, 1000W, 3000W, 5000W).

## 3. Battery Sizing
- **Total Energy Needed**: $Battery_{Wh} = P_{running} \times backup\_hours$
- **Series Count**: $Batteries_{series} = \frac{System\ Voltage}{12V}$
- **Ah per Battery**: $Ah_{per\_battery} = \lceil \frac{Battery_{Wh}}{System\ Voltage} \rceil$
- The Ah is then rounded up to a standard battery size (100Ah, 150Ah, 200Ah, 250Ah).

## 4. Solar Panel Sizing
- **Peak Sun Hours**: 4.5 hours/day (average for Bangladesh).
- **Efficiency Factor**: 0.75 (accounting for heat, dust, wiring, and mismatch losses).
- **Required Array Size (Wp)**: $P_{solar} = \frac{E_{daily}}{4.5 \times 0.75}$
- **Panel Count**: $\lceil \frac{P_{solar}}{Panel\ Wattage} \rceil$

## 5. ROI & Savings
- **Electricity Rate**: ৳8.50 / kWh (SREDA average).
- **Monthly Generation**: $E_{daily\_kWh} \times 30$
- **Monthly Savings**: $Monthly\ Generation \times ৳8.50$
- **Payback Period (Years)**: $\frac{System\ Cost}{Monthly\ Savings \times 12}$
- **10-Year Savings**: $(Monthly\ Savings \times 12 \times 10) - System\ Cost$

## 6. Plan Adjustments
The calculation engine automatically tailors the components into three tiers:
1. **Budget**: Uses a 24V system, minimal backup (2 hours), and adjusts the solar panel count by `-1` (reducing upfront cost).
2. **Standard**: Uses a 24V system, matches the requested load shedding hours (minimum 4 hours), exact solar panel match.
3. **Premium**: Uses a 48V system, extensive backup (minimum 8 hours), and adjusts panel count by `+2` for faster charging and hybrid surplus capabilities.
