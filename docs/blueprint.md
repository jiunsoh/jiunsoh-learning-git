# **App Name**: StockPilot

## Core Features:

- Data Import & Column Mapping: Upload HQ and Retail stock files (Excel). Allow users to map columns to 'ItemCode', 'Qty'.
- Data Sanitization: Handle missing values by filling with 0. Treat negative HQ quantities as 0.
- Stock Balancing Logic: Suggest stock movements ('Restock Retail', 'Return to HQ', or 'Balanced') based on HQ/Retail quantities and the user-defined 'Low Stock Threshold'. Calculate the optimal quantities to move.
- Action Suggestion Engine: Based on inventory data and balancing logic, this engine suggests whether to restock retail, return stock to HQ, or maintain the current balance.
- Threshold Adjustment: Implement a slider for users to adjust the 'Low Stock Threshold' and dynamically update the stock balancing suggestions.
- Interactive Table Display: Display the merged and processed data in an interactive table, highlighting 'Restock Retail' rows in green and 'Return to HQ' rows in orange.
- Data Export: Enable users to download the final processed table as an Excel file.

## Style Guidelines:

- Primary color: Deep Blue (#1E3A8A) to evoke trust and efficiency.
- Background color: Very light blue (#F0F9FF).
- Accent color: Yellow-Orange (#D97706), providing contrast and highlighting crucial elements
- Body and headline font: 'Inter', a sans-serif font known for its modern, machined, objective, neutral look, lending a clean and readable feel to the dashboard.
- Use simple, clear icons to represent actions like 'Restock' and 'Return'.
- Employ a clean and organized layout with a sidebar for inputs and a main table for results.
- Subtle animations on data updates to provide a dynamic feel.