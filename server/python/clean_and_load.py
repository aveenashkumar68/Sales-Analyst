import json
import os
import sqlite3
import sys
import pandas as pd


def load_dataframe(file_path: str) -> pd.DataFrame:
    ext = os.path.splitext(file_path)[1].lower()
    if ext == ".csv":
        return pd.read_csv(file_path)
    if ext == ".tsv":
        return pd.read_csv(file_path, sep="\t")
    if ext in (".xlsx", ".xls"):
        return pd.read_excel(file_path)
    if ext == ".json":
        try:
            df = pd.read_json(file_path)
        except ValueError:
            df = pd.read_json(file_path, lines=True)
        if not isinstance(df, pd.DataFrame):
            raise ValueError("JSON must represent a tabular array of records.")
        return df
    raise ValueError(f"Unsupported file extension: {ext}")


def clean_column_names(df: pd.DataFrame) -> pd.DataFrame:
    seen = {}
    new_cols = []
    for col in df.columns:
        name = str(col).strip() or "column"
        if name in seen:
            seen[name] += 1
            name = f"{name}_{seen[name]}"
        else:
            seen[name] = 0
        new_cols.append(name)
    df.columns = new_cols
    return df


def infer_and_clean_columns(df: pd.DataFrame):
    col_types = {}
    for col in df.columns:
        series = df[col]
        if pd.api.types.is_object_dtype(series) or pd.api.types.is_string_dtype(series):
            cleaned = series.astype(str).str.strip()
            cleaned = cleaned.replace({"": None, "nan": None, "None": None, "NaN": None, "NULL": None})
            df[col] = cleaned

            non_null = cleaned.dropna()
            if len(non_null) > 0:
                parsed_dates = pd.to_datetime(non_null, errors="coerce", format="mixed")
                if parsed_dates.notna().mean() >= 0.8:
                    full_dates = pd.to_datetime(cleaned, errors="coerce", format="mixed")
                    df[col] = full_dates.dt.strftime("%Y-%m-%d").where(full_dates.notna(), None)
                    col_types[col] = "DATE"
                    continue

                numeric_candidate = non_null.str.replace(r"[$,%\s]", "", regex=True)
                parsed_num = pd.to_numeric(numeric_candidate, errors="coerce")
                if parsed_num.notna().mean() >= 0.9:
                    full_num = pd.to_numeric(
                        cleaned.str.replace(r"[$,%\s]", "", regex=True), errors="coerce"
                    )
                    df[col] = full_num
                    col_types[col] = "DOUBLE"
                    continue

            col_types[col] = "VARCHAR"
        elif pd.api.types.is_integer_dtype(series):
            col_types[col] = "BIGINT"
        elif pd.api.types.is_float_dtype(series):
            col_types[col] = "DOUBLE"
        elif pd.api.types.is_datetime64_any_dtype(series):
            df[col] = series.dt.strftime("%Y-%m-%d").where(series.notna(), None)
            col_types[col] = "DATE"
        else:
            df[col] = series.astype(str)
            col_types[col] = "VARCHAR"
    return df, col_types


def main():
    if len(sys.argv) < 4:
        print(json.dumps({"error": "Usage: clean_and_load.py <csv_path> <db_path> <table_name>", "code": "BAD_ARGS"}))
        sys.exit(1)

    csv_path, db_path, table_name = sys.argv[1], sys.argv[2], sys.argv[3]

    try:
        df = load_dataframe(csv_path)
    except Exception as exc:
        print(json.dumps({"error": f"Could not parse data file: {exc}", "code": "INVALID_CSV"}))
        sys.exit(2)

    raw_rows = int(len(df))
    if raw_rows == 0:
        print(json.dumps({"error": "The uploaded CSV contains no data rows.", "code": "EMPTY_CSV"}))
        sys.exit(2)

    if raw_rows > 100000:
        print(json.dumps({"error": f"CSV has {raw_rows:,} rows, exceeding the 100,000 row limit.", "code": "TOO_MANY_ROWS"}))
        sys.exit(3)

    df = clean_column_names(df)
    df, col_types = infer_and_clean_columns(df)

    before_empty = len(df)
    df = df.dropna(how="all")
    dropped_empty = int(before_empty - len(df))

    before_dedup = len(df)
    df = df.drop_duplicates()
    duplicate_rows = int(before_dedup - len(df))

    row_count = int(len(df))
    if row_count == 0:
        print(json.dumps({"error": "No valid rows remained after cleaning.", "code": "EMPTY_CSV"}))
        sys.exit(2)

    conn = sqlite3.connect(db_path)
    try:
        df.to_sql(table_name, conn, if_exists="replace", index=False)
        conn.commit()
    finally:
        conn.close()

    columns = []
    for col in df.columns:
        missing_count = int(df[col].isna().sum())
        unique_count = int(df[col].nunique(dropna=True))
        columns.append({
            "name": col,
            "type": col_types.get(col, "VARCHAR"),
            "missingCount": missing_count,
            "missingPct": round((missing_count / row_count) * 100, 1) if row_count > 0 else 0.0,
            "uniqueCount": unique_count,
        })

    sample_df = df.head(5).where(pd.notna(df.head(5)), None)
    sample_rows = json.loads(sample_df.to_json(orient="records"))

    print(json.dumps({
        "rowCount": row_count,
        "rawRowCount": raw_rows,
        "droppedRows": dropped_empty,
        "duplicateRows": duplicate_rows,
        "columns": columns,
        "sampleRows": sample_rows,
    }))


if __name__ == "__main__":
    main()
