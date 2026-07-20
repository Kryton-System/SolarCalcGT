# SolarCalcGT Overview

## Introduction
SolarCalcGT is a comprehensive, bilingual (English and Bengali) web application designed to estimate and size solar panel systems for homes in Bangladesh. The tool takes user inputs regarding their household appliances, usage patterns, and load shedding hours, and outputs a series of tailored solar system plans.

## Key Features
1. **Appliance Input Form**: Users can specify the quantity and daily usage hours of various appliances (e.g., fans, lights, TVs, refrigerators, water pumps).
2. **Dynamic Load Calculation**: Accounts for both standard running load and the initial surge load (inrush current) for motor-based appliances like water pumps.
3. **Automated Sizing Engine**: Calculates the required inverter capacity, battery capacity (Ah), and solar panel array size (Wp) based on Bangladesh-specific metrics (e.g., 4.5 peak sun hours).
4. **Tailored Plans**: Generates three distinct plans:
   - **Budget Plan**: Minimal backup (minimum 2 hours) at the lowest cost, using 24V architecture.
   - **Standard Plan**: Balanced performance covering average load shedding hours (minimum 4 hours), using 24V architecture.
   - **Premium Plan**: Full-day independence (minimum 8 hours) with a hybrid 48V architecture and surplus solar capacity.
5. **ROI Calculator**: Estimates the monthly savings, payback period in years, and 10-year net savings based on the standard Bangladesh electricity rate (৳8.50/kWh).
6. **SREDA Alignment**: Integrates logic and product recommendations that align with the Sustainable and Renewable Energy Development Authority (SREDA) guidelines.
7. **Bilingual Support**: Full toggleable support for English and Bengali.
8. **Admin Panel**: An authenticated section for administrators to manage configurations (viewing components, downloading PDFs, etc.).

## Target Audience
- Homeowners in Bangladesh looking to transition to solar energy.
- Installers or agents providing quick quotations and system sizing to clients.
