#!/usr/bin/env python3
"""Regenerate the web fonts in site/fonts from the originals in Font/.

Requires fontTools and Brotli:
    python -m pip install fonttools brotli
"""

from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "Font"
TARGET = ROOT / "site" / "fonts"

FONTS = {
    "Bookerly Light.ttf": "bookerly-light.woff2",
    "Bookerly.ttf": "bookerly-regular.woff2",
    "Bookerly Italic.ttf": "bookerly-italic.woff2",
    "Bookerly Bold.ttf": "bookerly-bold.woff2",
    "Bookerly Bold Italic.ttf": "bookerly-bold-italic.woff2",
    "Bookerly Display.ttf": "bookerly-display-regular.woff2",
    "Bookerly Display Italic.ttf": "bookerly-display-italic.woff2",
    "Bookerly Display Bold.ttf": "bookerly-display-bold.woff2",
}

UNICODES = ",".join(
    [
        "U+0000-00FF",  # Basic Latin + Latin-1
        "U+0100-017F",  # Latin Extended-A
        "U+0180-024F",  # Latin Extended-B
        "U+02B0-02FF",  # Spacing modifiers
        "U+0300-036F",  # Combining marks
        "U+0370-03FF",  # Greek
        "U+0400-04FF",  # Cyrillic
        "U+1E00-1EFF",  # Latin Extended Additional
        "U+2000-206F",  # General punctuation
        "U+2070-209F",  # Super/subscripts
        "U+20A0-20CF",  # Currency
        "U+2100-214F",  # Letterlike symbols
        "U+2150-218F",  # Number forms
        "U+2190-21FF",  # Arrows
        "U+2200-22FF",  # Mathematical operators
        "U+2300-23FF",  # Miscellaneous technical
        "U+25A0-25FF",  # Geometric shapes
        "U+2600-26FF",  # Miscellaneous symbols
        "U+27C0-27EF",  # Miscellaneous mathematical symbols
        "U+2A00-2AFF",  # Supplemental mathematical operators
        "U+FB00-FB06",  # Latin ligatures
    ]
)


def main() -> int:
    TARGET.mkdir(parents=True, exist_ok=True)

    for source_name, target_name in FONTS.items():
        source = SOURCE / source_name
        if not source.exists():
            print(f"Missing font: {source}", file=sys.stderr)
            return 1
        target = TARGET / target_name
        command = [
            sys.executable,
            "-m",
            "fontTools.subset",
            str(source),
            f"--output-file={target}",
            "--flavor=woff2",
            f"--unicodes={UNICODES}",
            "--layout-features=*",
            "--name-IDs=*",
            "--name-languages=*",
            "--notdef-glyph",
            "--notdef-outline",
            "--recommended-glyphs",
        ]
        subprocess.run(command, check=True)
        print(f"  {source.name} → site/fonts/{target.name}")

    print(f"\nWrote {len(FONTS)} web fonts to {TARGET}.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
