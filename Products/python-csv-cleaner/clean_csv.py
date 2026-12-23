#!/usr/bin/env python3
"""Normalize whitespace and UTF-8 encoding in a CSV file."""

import argparse
import csv
import os
import sys
import tempfile
from pathlib import Path


def clean_csv(input_path: Path, output_path: Path) -> int:
    source = input_path.resolve()
    destination = output_path.resolve()
    if source == destination:
        raise ValueError("Input and output paths must be different.")
    if not source.is_file():
        raise FileNotFoundError("Input CSV file does not exist.")

    destination.parent.mkdir(parents=True, exist_ok=True)
    temporary_path = None
    try:
        with source.open("r", encoding="utf-8-sig", newline="") as input_file:
            sample = input_file.read(8192)
            input_file.seek(0)
            try:
                dialect = csv.Sniffer().sniff(sample, delimiters=",;\t|")
            except csv.Error:
                dialect = csv.excel

            reader = csv.reader(input_file, dialect)
            headers = next(reader, None)
            if not headers:
                raise ValueError("The CSV file must contain a header row.")

            cleaned_headers = [header.strip() for header in headers]
            if any(not header for header in cleaned_headers):
                raise ValueError("Header names cannot be empty.")
            if len(set(cleaned_headers)) != len(cleaned_headers):
                raise ValueError("Header names must be unique after trimming.")

            with tempfile.NamedTemporaryFile(
                mode="w",
                encoding="utf-8-sig",
                newline="",
                dir=destination.parent,
                prefix=f".{destination.name}.",
                suffix=".tmp",
                delete=False,
            ) as output_file:
                temporary_path = Path(output_file.name)
                writer = csv.writer(output_file, dialect)
                writer.writerow(cleaned_headers)
                row_count = 0
                for row in reader:
                    if len(row) != len(cleaned_headers):
                        raise ValueError(
                            f"Row {reader.line_num} has {len(row)} values; "
                            f"expected {len(cleaned_headers)}."
                        )
                    writer.writerow([value.strip() for value in row])
                    row_count += 1

        os.replace(temporary_path, destination)
        return row_count
    except Exception:
        if temporary_path is not None:
            temporary_path.unlink(missing_ok=True)
        raise


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Trim CSV headers and values, then write a UTF-8-BOM CSV."
    )
    parser.add_argument("input", type=Path, help="Source CSV file")
    parser.add_argument("output", type=Path, help="Cleaned CSV output file")
    args = parser.parse_args()

    try:
        rows = clean_csv(args.input, args.output)
    except (OSError, UnicodeError, csv.Error, ValueError) as error:
        print(f"Error: {error}", file=sys.stderr)
        return 1

    print(f"Cleaned {rows} data row(s): {args.output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
