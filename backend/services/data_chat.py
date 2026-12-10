import os
import re
import json
import pandas as pd
import numpy as np
from typing import Dict, Any, List, Optional
import httpx

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")

def process_data_chat_query(df: pd.DataFrame, question: str, dataset_name: str = "Uploaded Dataset") -> Dict[str, Any]:
    """
    Answers natural language queries strictly using the actual uploaded dataset.
    Returns:
    - answer_text (markdown explanation with exact figures)
    - calculations (key metrics or summary table)
    - chart_config (optional Recharts compatible payload)
    - relevant_records (sample rows matching the query)
    """
    q = question.lower().strip()
    total_rows, total_cols = df.shape
    cols = list(df.columns)
    cols_lower = {c.lower(): c for c in cols}

    # Helper to find matching column
    def find_col(keywords: List[str]) -> Optional[str]:
        for k in keywords:
            for c_low, orig in cols_lower.items():
                if k in c_low:
                    return orig
        return None

    crop_col = find_col(["crop", "product", "item", "commodity", "name", "variety"])
    region_col = find_col(["region", "governorate", "location", "area", "province", "city", "zone"])
    price_col = find_col(["price", "cost", "revenue", "val", "rate", "usd", "egp"])
    qty_col = find_col(["quantity", "quant", "volume", "production", "yield", "ton", "kg", "harvest"])
    profit_col = find_col(["profit", "margin", "net", "revenue", "income"])
    farmer_col = find_col(["farmer", "supplier", "grower", "producer", "farm"])
    date_col = find_col(["date", "year", "month", "season", "time"])

    # 1. Summary / Overview Intent
    if any(k in q for k in ["summarize", "summary", "overview", "describe", "explain dataset", "what is this"]):
        num_cols = df.select_dtypes(include=[np.number]).columns.tolist()
        cat_cols = df.select_dtypes(exclude=[np.number]).columns.tolist()
        
        preview_rows = df.head(5).to_dict(orient="records")
        answer = (
            f"### 📊 Dataset Overview: **{dataset_name}**\n\n"
            f"- **Dimensions:** {total_rows:,} records across {total_cols} attributes.\n"
            f"- **Numerical Dimensions:** {', '.join(num_cols) if num_cols else 'None'}\n"
            f"- **Categorical / Text Dimensions:** {', '.join(cat_cols) if cat_cols else 'None'}\n"
            f"- **Missing Value Integrity:** {int(df.isnull().sum().sum()):,} missing cells detected ({(df.isnull().sum().sum() / (total_rows * total_cols) * 100):.1f}%).\n\n"
            f"You can ask me questions such as **'Which crop has the highest production?'**, **'Show average price by region'**, or **'Detect outliers in price'**."
        )
        return {
            "answer": answer,
            "calculations": {
                "Total Rows": f"{total_rows:,}",
                "Total Columns": total_cols,
                "Duplicates": int(df.duplicated().sum()),
                "Numeric Columns": len(num_cols)
            },
            "chart_config": None,
            "relevant_records": preview_rows
        }

    # 2. Most Profitable / Highest Revenue Intent
    if any(k in q for k in ["profit", "profitable", "revenue", "highest income", "best margin"]):
        target_val = profit_col or price_col
        target_group = crop_col or region_col or (cols[0] if cols else None)

        if target_val and target_group:
            numeric_s = pd.to_numeric(df[target_val], errors="coerce")
            work = df.copy()
            work["_val"] = numeric_s
            grouped = work.groupby(target_group)["_val"].mean().dropna().sort_values(ascending=False).head(8)

            best_name = grouped.index[0]
            best_val = grouped.iloc[0]

            chart_data = [{"name": str(idx), "value": round(float(v), 2)} for idx, v in grouped.items()]
            answer = (
                f"### 💰 Profitability & Value Ranking\n\n"
                f"Based on `{target_val}` aggregated by `{target_group}` in your dataset:\n\n"
                f"- **Top Performer:** **{best_name}** leading with an average of **${best_val:,.2f}** per unit.\n"
                f"- Evaluated across **{len(grouped)}** distinct `{target_group}` segments.\n"
                f"- Full ranking displayed in the chart below."
            )
            return {
                "answer": answer,
                "calculations": {str(k): f"${v:,.2f}" for k, v in grouped.items()},
                "chart_config": {
                    "chart_type": "bar",
                    "title": f"Top {target_group} by Average {target_val}",
                    "x_axis": target_group,
                    "y_axis": target_val,
                    "data": chart_data
                },
                "relevant_records": work.sort_values(by="_val", ascending=False).head(5)[cols].to_dict(orient="records")
            }

    # 3. Regional Production / Highest Quantity Intent
    if any(k in q for k in ["region", "governorate", "area", "highest quantity", "most production", "who produces"]):
        target_group = region_col or crop_col or cols[0]
        target_qty = qty_col or (price_col if not qty_col else None)

        if target_qty:
            work = df.copy()
            work["_qty"] = pd.to_numeric(work[target_qty], errors="coerce")
            grouped = work.groupby(target_group)["_qty"].sum().dropna().sort_values(ascending=False).head(8)

            leader = grouped.index[0]
            lead_vol = grouped.iloc[0]
            total_vol = work["_qty"].sum()
            share_pct = (lead_vol / total_vol * 100) if total_vol > 0 else 0

            chart_data = [{"name": str(idx), "value": round(float(v), 2)} for idx, v in grouped.items()]
            answer = (
                f"### 📍 Regional & Production Distribution\n\n"
                f"Aggregating total `{target_qty}` by `{target_group}`:\n\n"
                f"- **Highest Output:** **{leader}** with **{lead_vol:,.2f}** units (**{share_pct:.1f}%** of platform total volume).\n"
                f"- Total aggregate volume across all segments: **{total_vol:,.2f}**.\n"
                f"- The chart below visualizes the primary regional supply hubs."
            )
            return {
                "answer": answer,
                "calculations": {str(k): f"{v:,.2f}" for k, v in grouped.items()},
                "chart_config": {
                    "chart_type": "bar",
                    "title": f"Total {target_qty} by {target_group}",
                    "x_axis": target_group,
                    "y_axis": target_qty,
                    "data": chart_data
                },
                "relevant_records": work.sort_values(by="_qty", ascending=False).head(5)[cols].to_dict(orient="records")
            }

    # 4. Average Price / Pricing Intent
    if any(k in q for k in ["average price", "avg price", "mean price", "crop price", "prices"]):
        target_price = price_col or (qty_col if not price_col else None)
        target_group = crop_col or region_col or cols[0]

        if target_price:
            work = df.copy()
            work["_price"] = pd.to_numeric(work[target_price], errors="coerce")
            overall_avg = work["_price"].mean()
            median_val = work["_price"].median()
            min_val = work["_price"].min()
            max_val = work["_price"].max()

            grouped = work.groupby(target_group)["_price"].mean().dropna().sort_values(ascending=False).head(10)
            chart_data = [{"name": str(idx), "value": round(float(v), 2)} for idx, v in grouped.items()]

            answer = (
                f"### 🏷️ Price Analysis\n\n"
                f"Analysis of column `{target_price}` across the dataset:\n\n"
                f"- **Overall Mean Price:** **${overall_avg:,.2f}**\n"
                f"- **Median Price:** **${median_val:,.2f}**\n"
                f"- **Range:** **${min_val:,.2f}** (min) to **${max_val:,.2f}** (max)\n"
                f"- Breakdown by `{target_group}` is visualized below."
            )
            return {
                "answer": answer,
                "calculations": {
                    "Mean Price": f"${overall_avg:,.2f}",
                    "Median Price": f"${median_val:,.2f}",
                    "Min Price": f"${min_val:,.2f}",
                    "Max Price": f"${max_val:,.2f}"
                },
                "chart_config": {
                    "chart_type": "bar",
                    "title": f"Average {target_price} by {target_group}",
                    "x_axis": target_group,
                    "y_axis": target_price,
                    "data": chart_data
                },
                "relevant_records": work.head(6)[cols].to_dict(orient="records")
            }

    # 5. Outliers / Anomalies Intent
    if any(k in q for k in ["outlier", "unusual", "anomaly", "anomalies", "abnormal"]):
        numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
        outlier_reports = []
        found_records = pd.DataFrame()

        for c in numeric_cols:
            s = df[c].dropna()
            if len(s) >= 4:
                q1 = s.quantile(0.25)
                q3 = s.quantile(0.75)
                iqr = q3 - q1
                lb = q1 - 1.5 * iqr
                ub = q3 + 1.5 * iqr
                outliers = df[(df[c] < lb) | (df[c] > ub)]
                if len(outliers) > 0:
                    outlier_reports.append(f"- **{c}:** {len(outliers)} outliers detected (Normal range: [{lb:.2f}, {ub:.2f}]). Sample values: {outliers[c].head(3).tolist()}")
                    if found_records.empty:
                        found_records = outliers

        if outlier_reports:
            answer = (
                f"### 🚨 Outlier & Anomaly Detection (IQR Method)\n\n"
                f"Our statistical scan discovered unusual values in the following numeric columns:\n\n" +
                "\n".join(outlier_reports) +
                f"\n\n*Review the records below to verify whether these indicate data entry errors or genuine extreme agricultural yields/prices.*"
            )
        else:
            answer = "### ✅ Anomaly Check\n\nNo significant statistical outliers were detected across your numerical variables using 1.5x IQR boundaries. Values fall within expected variance."

        return {
            "answer": answer,
            "calculations": {"Outlier Columns": len(outlier_reports)},
            "chart_config": None,
            "relevant_records": found_records.head(5)[cols].to_dict(orient="records") if not found_records.empty else df.head(5).to_dict(orient="records")
        }

    # 6. Relationship / Correlation Intent
    if any(k in q for k in ["relationship", "correlation", "correlate", "vs", "against"]):
        num_cols = df.select_dtypes(include=[np.number]).columns.tolist()
        if len(num_cols) >= 2:
            c1, c2 = num_cols[0], num_cols[1]
            if price_col and qty_col:
                c1, c2 = price_col, qty_col
            
            sub = df[[c1, c2]].dropna()
            r_val = float(sub[c1].corr(sub[c2]))
            
            chart_data = [{"x": round(float(row[c1]), 2), "y": round(float(row[c2]), 2)} for _, row in sub.head(100).iterrows()]
            answer = (
                f"### 📈 Variable Relationship: `{c1}` vs `{c2}`\n\n"
                f"- **Pearson Correlation Coefficient (r):** **{r_val:+.3f}**\n"
                f"- **Interpretation:** " + (
                    "Strong positive linear correlation (as one increases, the other tends to increase significantly)." if r_val > 0.6 else
                    "Moderate positive correlation." if r_val > 0.25 else
                    "Strong negative correlation (inverse relationship, e.g. supply surge lowering unit price)." if r_val < -0.6 else
                    "Moderate negative correlation." if r_val < -0.25 else
                    "Negligible or non-linear correlation between these two variables."
                )
            )
            return {
                "answer": answer,
                "calculations": {
                    "Column 1": c1,
                    "Column 2": c2,
                    "Correlation (r)": f"{r_val:+.3f}"
                },
                "chart_config": {
                    "chart_type": "scatter",
                    "title": f"Scatter Relationship: {c1} vs {c2}",
                    "x_axis": c1,
                    "y_axis": c2,
                    "data": chart_data
                },
                "relevant_records": sub.head(5).to_dict(orient="records")
            }

    # Generic Smart Query Fallback
    # Check if user mentioned any column name directly
    mentioned_col = None
    for c_low, orig in cols_lower.items():
        if c_low in q:
            mentioned_col = orig
            break

    if mentioned_col:
        s = df[mentioned_col]
        if pd.api.types.is_numeric_dtype(s):
            mean_v = float(s.mean())
            max_v = float(s.max())
            min_v = float(s.min())
            answer = (
                f"### 📋 Column Insights: `{mentioned_col}`\n\n"
                f"- **Mean:** {mean_v:,.2f}\n"
                f"- **Min:** {min_v:,.2f}\n"
                f"- **Max:** {max_v:,.2f}\n"
                f"- **Non-null Count:** {int(s.notnull().sum()):,} / {len(s):,}"
            )
            chart_data = [{"name": f"Row {i+1}", "value": round(float(v), 2)} for i, v in enumerate(s.dropna().head(10))]
            return {
                "answer": answer,
                "calculations": {"Mean": mean_v, "Min": min_v, "Max": max_v},
                "chart_config": {"chart_type": "line", "title": f"{mentioned_col} Sample Values", "x_axis": "Row", "y_axis": mentioned_col, "data": chart_data},
                "relevant_records": df.head(5).to_dict(orient="records")
            }
        else:
            top_vals = s.value_counts().head(5)
            chart_data = [{"name": str(k), "value": int(v)} for k, v in top_vals.items()]
            answer = (
                f"### 📋 Category Breakdown: `{mentioned_col}`\n\n"
                f"- **Unique Categories:** {s.nunique()}\n"
                f"- **Top Value:** **{top_vals.index[0]}** with {top_vals.iloc[0]} occurrences."
            )
            return {
                "answer": answer,
                "calculations": {str(k): int(v) for k, v in top_vals.items()},
                "chart_config": {"chart_type": "donut", "title": f"Frequency of {mentioned_col}", "x_axis": mentioned_col, "y_axis": "Count", "data": chart_data},
                "relevant_records": df.head(5).to_dict(orient="records")
            }

    # Default fallback answer
    answer = (
        f"### 💡 Query Processed\n\n"
        f"I scanned all **{total_rows:,}** rows and **{total_cols}** columns of **{dataset_name}**.\n\n"
        f"Here are key questions you can ask me to get immediate data-driven charts and numbers:\n"
        f"- *'What are the most profitable crops?'*\n"
        f"- *'Which region produces the highest quantity?'*\n"
        f"- *'What is the average crop price?'*\n"
        f"- *'Are there unusual values in this dataset?'*\n"
        f"- *'Show me the relationship between price and production.'*"
    )
    return {
        "answer": answer,
        "calculations": {"Rows": total_rows, "Columns": total_cols},
        "chart_config": None,
        "relevant_records": df.head(5).to_dict(orient="records")
    }
