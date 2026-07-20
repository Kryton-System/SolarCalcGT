# Database & Data Model

SolarCalcGT currently operates as a client-side Single Page Application (SPA). Instead of a traditional backend relational database (like PostgreSQL or MySQL), it utilizes a static, in-memory data store defined in `src/data.ts` and leverages the browser's `localStorage` for administrative persistence.

## 1. Current Architecture (Client-Side DB)

### A. Static Reference Data
The `src/data.ts` file acts as the primary seed file. It exports several read-only lists that drive the UI and calculations:
- `appliances`: A static array of common Bangladeshi household items (Fans, TVs, Pumps). Each object holds its wattage, category, and a boolean `isMotor` (crucial for calculating the $3\times$ surge load).
- `houseTypes`: Basic user profiles (Flat, Village Home, Business).
- `districts`: A list of major Bangladeshi districts.
- `pricingData`: Hardcoded logic for standard Bangladesh electricity rates (৳8.50/kWh), installation costs (basic/standard/premium), and standard solar variables (4.5 peak sun hours, 75% efficiency).

### B. Admin-Managed Products (LocalStorage)
To allow administrators to manage SREDA-approved solar products without deploying new code, the app relies on `localStorage`.
- **Default Seed**: `defaultProducts` array seeds the `localStorage` initially.
- **Product Types**: Includes `inverter`, `panel`, and `battery`. Each product has a `capacityWatt`, `priceBdt`, and a `sredaApproved` boolean flag.
- **Admin Service**: `src/adminService.ts` handles reading and writing products to `localStorage` under specific keys. The `loadProducts()` function prioritizes `localStorage` over the hardcoded seed.

---

## 2. Future Backend Database Design (ERD)

If SolarCalcGT scales to require user accounts, saved quotes, and dynamic live product pricing, a traditional database (e.g., PostgreSQL via Supabase or Firebase) should be implemented. Below is the proposed Entity-Relationship schema for that migration:

### **Users Table**
- `id` (UUID, Primary Key)
- `email` (String, Unique)
- `role` (Enum: `admin`, `user`, `agent`)
- `created_at` (Timestamp)

### **Products Table**
*Replaces the `defaultProducts` array.*
- `id` (UUID, Primary Key)
- `type` (Enum: `inverter`, `panel`, `battery`)
- `brand` (String)
- `model` (String)
- `capacity_watt` (Integer)
- `price_bdt` (Integer)
- `sreda_approved` (Boolean)
- `active` (Boolean)

### **Appliances Table**
*Replaces the `appliances` array.*
- `id` (UUID, Primary Key)
- `name_en` (String)
- `name_bn` (String)
- `watt` (Integer)
- `is_motor` (Boolean)
- `icon` (String)

### **Saved_Quotations Table**
*To allow users/agents to save generated plans.*
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key -> Users)
- `district` (String)
- `load_shedding_hours` (Integer)
- `total_load_watts` (Integer)
- `selected_plan_type` (Enum: `budget`, `standard`, `premium`)
- `estimated_cost` (Integer)
- `created_at` (Timestamp)

### **Quotation_Appliances Table (Many-to-Many Join)**
*Records what appliances the user inputted for a specific quote.*
- `quotation_id` (UUID, Foreign Key -> Saved_Quotations)
- `appliance_id` (UUID, Foreign Key -> Appliances)
- `quantity` (Integer)
- `hours_per_day` (Integer)
