# User & Admin Guide

## For Users (Homeowners)
SolarCalcGT is designed to be highly intuitive. Here is the step-by-step flow:

### 1. Appliance Input
- **Language Selection**: Users can toggle between English and Bengali using the button in the top navigation bar.
- **Appliance Selection**: Users are presented with a grid of common household appliances (Fans, TVs, Fridges, Pumps).
- **Quantity & Usage**: For each appliance, the user enters the quantity they own and the average number of hours they use it per day.

### 2. Environmental Factors
- **Load Shedding**: The user enters the average number of hours they face power outages (load shedding) daily.
- **Location**: The user selects their district (e.g., Dhaka, Chittagong).
- **Current Bill**: The user inputs their average monthly electricity bill to help calculate ROI accurately.

### 3. Reviewing Plans
Upon clicking "Calculate", the engine generates three options:
- **Budget Plan**: Best for strict budgets, providing essential backup.
- **Standard Plan**: Recommended for most households to cover typical load shedding.
- **Premium Plan**: For users wanting full independence and surplus generation.

Each plan card displays the required components (Solar Panels, Inverter, Battery) and the estimated total installation cost.

### 4. ROI Dashboard
Below the plans, users can see the **Return on Investment** metrics:
- Estimated Monthly Savings
- Break-even / Payback Period
- 10-Year Net Savings 

### 5. Exporting PDF
Users can click the "Download PDF Report" button on any plan to get a formal quotation that they can take to a solar installer.

---

## For Administrators

### Accessing the Admin Panel
- Scroll to the very bottom of the page in the footer.
- Click the small, discrete "Admin Access" link.
- Enter the admin credentials (default configured in `adminService.ts`).

### Admin Capabilities
- **Dashboard Overview**: View system-wide statistics (if hooked up to a backend).
- **Manage Products**: (UI placeholder) Adjust pricing or approve new panels/inverters.
- **Configuration**: Adjust system variables like the default electricity rate or SREDA compliance settings without needing a code deployment.
