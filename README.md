# Portfolio Drift Checker

A smart, client-side web application designed specifically for **Groww** users to analyze, manage, and rebalance their mutual fund portfolios. This tool parses your official Groww XLSX portfolio export, automatically categorizes your funds, compares your current allocation to a target strategy, and provides clear, actionable trade recommendations.

## Features

- **Official Groww Support:** Directly parses the multi-section XLSX report exported from the Groww mobile app or website.
- **Auto-Categorization:** Automatically classifies your funds into primary asset classes (Equity, Debt, Gold) using Groww's explicit categories.
- **Smart Rebalancing:** Compares your current allocation against predefined or custom target strategies.
- **New Money Integration:** Avoid unnecessary selling by factoring in new SIPs or lump-sum investments to correct portfolio drift.
- **Tax Awareness:** Alerts you about potential Short-Term Capital Gains (STCG) tax implications when equity sell alerts are generated.
- **Privacy First:** 100% client-side processing. Your financial data is parsed locally in your browser and is never uploaded to any server.

---

## How to Use (The Workflow)

### 1. Import the Holding Report
Start by uploading your official portfolio statement from Groww.
- **On Mobile App:** Go to your **Profile** (tap 'You') → Select **SIP & Reports** or **Reports** → Under Mutual Funds or Holdings, choose **Mutual Funds Holdings Statement** → Select date range or financial year and tap **Download** (as Excel) → Save the file.
- **On Web:** Navigate to **Portfolio** → **Mutual Funds** → Click the **Download** icon → Choose **Export as XLSX**.
- Drag and drop the downloaded `.xlsx` file into the **Import** tab. Note: The app comes with sample data pre-loaded so you can explore the interface before uploading your own file.

### 2. Check and Override Categories (Holdings Tab)
Once imported, navigate to the **Holdings** tab to review your portfolio.
- You will see a summary banner showing your Total Invested amount, Current Value, overall P&L, and XIRR.
- The app automatically maps your funds to three main asset classes: **Equity**, **Debt**, or **Gold**.
- **Crucial Step:** Review the auto-detected categories. If a fund is incorrectly classified (e.g., a balanced advantage fund that you consider pure equity, or an international fund you treat differently), you can manually override it using the dropdown in the "Category" column.

### 3. Pick or Build a Target Strategy (Strategy Tab)
Go to the **Strategy** tab to define your ideal portfolio asset allocation.
- **Predefined Strategies:** Choose from standard allocations tailored for different risk profiles (e.g., Balanced, Aggressive Growth, Conservative, All Weather).
- **Custom Strategy:** If you follow a specific allocation model, select "Custom" and input your exact desired percentages for Equity, Debt, and Gold.

### 4. Rebalance and Deploy (Rebalance Tab)
The final **Rebalance** tab acts as your action center. It calculates your portfolio drift and tells you exactly what to do.
- **Top Stats:** Instantly see your portfolio value, maximum drift percentage, and a clear **YES/NO** indicator on whether a rebalance is needed.
- **New Money:** Before selling existing holdings (which might trigger taxes or exit loads), input any new cash or SIP amounts you plan to deploy. The tool will mathematically figure out how to allocate this new money to bring your portfolio back to target weights. *(Note: New money inputted here increases the overall Portfolio Value to recalculate new targets, but it does not artificially increase the "Current" funds in your trade recommendation table until you actually deploy it).*
- **Allocation vs Target:** Visual horizontal progress bars comparing your current weight to your target weight, highlighting any class that has drifted.
- **Trade Recommendations (Asset Level):** A clean summary grid showing exactly how much (in ₹) you need to **BUY** or **SELL** at the broad category level to restore balance.
- **Fund-Level Hints:** If a rebalance is triggered, the bottom table provides tactical hints on which specific funds to consider redeeming from or topping up via SIP based on their size and category.

---

## Running Locally

To run the application on your own machine:

1. Ensure you have Node.js installed.
2. Clone or open the project folder.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open your browser and navigate to `http://localhost:5173`.
