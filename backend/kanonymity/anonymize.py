"""Turns students_raw.csv into students_anon.csv, where every student
shares their quasi-identifiers with at least K - 1 other students.

Run from the backend folder:  python kanonymity/anonymize.py
Uses only the Python standard library.
"""
import csv
import os
from datetime import date
from collections import Counter

K = 5

MAX_SUPPRESSED = 0.10  # accept a level only if it deletes at most 10% of rows

# From most detail to least: (name, age band width, region?, group years?, hide branch?)
LEVELS = [
    ("Level 1: 2-year age bands, governorate, exact year", 2, False, False, False),
    ("Level 2: 3-year age bands, region, year 1-2 or 3-4", 3, True, True, False),
    ("Level 3: as level 2, branch hidden", 3, True, True, True),
]

HERE = os.path.dirname(os.path.abspath(__file__))
INPUT = os.path.join(HERE, "students_raw.csv")
OUTPUT = os.path.join(HERE, "students_anon.csv")

# Name a person on their own: removed completely
DIRECT_IDENTIFIERS = ["enrollmentNo", "firstName", "lastName", "email", "phone", "address", "pincode"]
# Identify someone when combined: generalized in the next step
QUASI_IDENTIFIERS = ["dob", "gender", "state", "semester", "branch"]
# What the data is kept for: left as it is
SENSITIVE = ["bloodGroup", "avgMark"]
# Generalized column names in the output file
GENERAL_QI = ["ageBand", "gender", "location", "year", "branch"]

REGIONS = {"Cairo": "Greater Cairo", "Giza": "Greater Cairo", "Alexandria": "Alexandria"}


def age_on(dob, today):
    """Age in whole years on the given day."""
    born = date.fromisoformat(dob)
    return today.year - born.year - ((today.month, today.day) < (born.month, born.day))


def age_band(age, width):
    """21 with width 3 -> '21-23'."""
    low = (age // width) * width
    return f"{low}-{low + width - 1}"


def generalize(rows, age_width, use_region, group_years, hide_branch, today):
    out = []
    for r in rows:
        year = (int(r["semester"]) + 1) // 2  # semesters 1-2 -> year 1 ... 7-8 -> year 4
        out.append({
            "ageBand": age_band(age_on(r["dob"], today), age_width),
            "gender": r["gender"],
            "location": REGIONS.get(r["state"], "Other") if use_region else r["state"],
            "year": ("1-2" if year <= 2 else "3-4") if group_years else str(year),
            "branch": "*" if hide_branch else r["branch"],
            "bloodGroup": r["bloodGroup"],
            "avgMark": r["avgMark"],
        })
    return out

def suppress(rows):
    """Delete rows whose quasi-identifier group has fewer than K people."""
    key = lambda r: tuple(r[c] for c in GENERAL_QI)
    sizes = Counter(key(r) for r in rows)
    kept = [r for r in rows if sizes[key(r)] >= K]
    return kept, len(rows) - len(kept), sizes


def main():
    with open(INPUT, newline="", encoding="utf-8") as f:
        raw = list(csv.DictReader(f))
    print(f"Read {len(raw)} rows from {INPUT}")

    # Keep only the quasi-identifiers and sensitive columns
    rows = [{c: r[c] for c in QUASI_IDENTIFIERS + SENSITIVE} for r in raw]
    print(f"Removed direct identifiers: {', '.join(DIRECT_IDENTIFIERS)}")

    today = date.today()
    for name, age_width, use_region, group_years, hide_branch in LEVELS:
        general = generalize(rows, age_width, use_region, group_years, hide_branch, today)
        kept, removed, sizes = suppress(general)
        share = removed / len(raw)
        print(f"{name}: {removed} rows would be suppressed ({share:.0%})")
        if share <= MAX_SUPPRESSED:
            break  # good enough: keep this level

    with open(OUTPUT, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=GENERAL_QI + SENSITIVE)
        writer.writeheader()
        writer.writerows(kept)

    print(f"Chosen: {name}")
    print(f"Wrote {len(kept)} rows to {OUTPUT} (k = {K}, {removed} rows suppressed)")


if __name__ == "__main__":
    main()

