"""Proves students_anon.csv is k-anonymous and compares it with students_raw.csv.

Run from the backend folder:  python kanonymity/check_k.py
"""
import csv
import os
import sys
from collections import Counter

K = 5
HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, "students_raw.csv")
ANON = os.path.join(HERE, "students_anon.csv")

RAW_QI = ["dob", "gender", "city", "semester", "branch"]
ANON_QI = ["ageBand", "gender", "location", "year", "branch"]
IDENTIFIERS = ["enrollmentNo", "firstName", "lastName", "email", "phone", "address", "pincode", "dob"]


def read(path):
    with open(path, newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def report(title, rows, columns):
    """Print group statistics and return the smallest group size."""
    sizes = Counter(tuple(r[c] for c in columns) for r in rows)
    unique = sum(1 for n in sizes.values() if n == 1)
    print(title)
    print(f"  rows: {len(rows)}")
    print(f"  groups: {len(sizes)}")
    print(f"  smallest group: {min(sizes.values())}")
    print(f"  people unique on these columns: {unique}")
    return min(sizes.values())


def main():
    raw, anon = read(RAW), read(ANON)
    print(f"Checking k = {K}\n")

    report("BEFORE (students_raw.csv)", raw, RAW_QI)
    print()
    smallest = report("AFTER (students_anon.csv)", anon, ANON_QI)
    print(f"  rows suppressed: {len(raw) - len(anon)}\n")

    leaked = [c for c in IDENTIFIERS if c in anon[0]]
    if leaked:
        print(f"FAIL: identifying columns still present: {', '.join(leaked)}")
        sys.exit(1)
    if smallest < K:
        print(f"FAIL: smallest group has {smallest} rows, needs at least {K}")
        sys.exit(1)
    print(f"PASS: every student shares their quasi-identifiers with at least {K - 1} others")


if __name__ == "__main__":
    main()