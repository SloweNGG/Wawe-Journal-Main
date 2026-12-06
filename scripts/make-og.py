"""Sayfa başına paylaşım görseli (Open Graph, 1200×630) üretir: public/og/<adres>.jpg

Kullanım (önce `npm run build`, çünkü başlıklar derlenmiş sayfalardan okunur; sonra yeniden derle):
    uv run --with pillow --with fonttools --with brotli python scripts/make-og.py

- Hangi sayfalar: dist/sitemap.xml'deki araç, blog, sözlük, entegrasyon, karşılaştırma ve özellik sayfaları
  (TR/DE kopyaları dahil). Ana sayfalar ve hukuki sayfalar markalı /og-image.jpg'de kalır.
- Başlık: sayfanın og:title'ı (" | Wawe Journal" eki atılır). TR/DE kopyalarında çevrilmiş başlık.
- Bağlantı: BaseHead.astro ve scripts/localize.mjs, public/og/<adres>.jpg varsa og:image/twitter:image'a onu yazar.
- Font: public/fonts'taki Geist (değişken, wght). latin ve latin-ext ayrı dosya olduğu için her karakter, onu
  içeren dosyadan çizilir (ş, ğ, İ latin-ext'te; ı, ü, ö latin'de).
- Başlık değişince bu betiği yeniden çalıştır; artık sitemap'te olmayan sayfaların görselleri silinir.
"""
import html
import io
import re
import sys
from pathlib import Path

from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
OUT = ROOT / "public" / "og"
FONTS = ROOT / "public" / "fonts"
LOGO = ROOT / "public" / "images" / "brand" / "logo-mark-96.webp"
W, H = 1200, 630

SKIP = {"", "privacy", "terms", "disclaimer", "about", "contact"}
LABELS = {
    "tools": {"en": "Free calculator", "tr": "Ücretsiz hesaplayıcı", "de": "Kostenloser Rechner"},
    "blog": {"en": "Guide", "tr": "Rehber", "de": "Ratgeber"},
    "glossary": {"en": "Trading glossary", "tr": "Trading sözlüğü", "de": "Trading-Glossar"},
    "integrations": {"en": "Integration", "tr": "Entegrasyon", "de": "Integration"},
    "vs": {"en": "Comparison", "tr": "Karşılaştırma", "de": "Vergleich"},
    "_": {"en": "Trading journal", "tr": "İşlem günlüğü", "de": "Trading-Journal"},
}
HUB_LABEL = {"tools": "tools", "blog": "blog", "glossary": "glossary", "integrations": "integrations"}


def woff2_font(name, size, weight):
    """woff2 → bellekte TTF → PIL font (değişken ağırlık ayarlı) + karakter kümesi."""
    tt = TTFont(FONTS / f"{name}.woff2")
    tt.flavor = None
    buf = io.BytesIO()
    tt.save(buf)
    cmap = set(tt.getBestCmap())
    buf.seek(0)
    font = ImageFont.truetype(buf, size)
    try:
        font.set_variation_by_axes([weight])
    except Exception:
        pass
    return font, cmap


class Face:
    """latin + latin-ext birlikte: her karakter onu içeren dosyadan."""

    def __init__(self, family, size, weight):
        self.parts = [woff2_font(f"{family}-latin", size, weight), woff2_font(f"{family}-latin-ext", size, weight)]
        self.size = size

    def font_for(self, ch):
        for font, cmap in self.parts:
            if ord(ch) in cmap:
                return font
        return self.parts[0][0]

    def runs(self, text):
        out = []
        for ch in text:
            f = self.font_for(ch)
            if out and out[-1][0] is f:
                out[-1][1] += ch
            else:
                out.append([f, ch])
        return out

    def width(self, text):
        return sum(f.getlength(t) for f, t in self.runs(text))

    def draw(self, d, xy, text, fill):
        x, y = xy
        for f, t in self.runs(text):
            d.text((x, y), t, font=f, fill=fill)
            x += f.getlength(t)


def wrap(face, text, max_w):
    words, lines, cur = text.split(), [], ""
    for w in words:
        trial = (cur + " " + w).strip()
        if face.width(trial) <= max_w or not cur:
            cur = trial
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def background():
    img = Image.new("RGB", (W, H), (5, 5, 7))
    glow = Image.new("RGB", (W, H), (0, 0, 0))
    g = ImageDraw.Draw(glow)
    g.ellipse((760, 250, 1420, 860), fill=(96, 64, 230))
    g.ellipse((-260, -320, 300, 160), fill=(40, 28, 110))
    glow = glow.filter(ImageFilter.GaussianBlur(160))
    img = Image.blend(img, glow, 0.55)
    # İnce çerçeve ve ızgara çizgisi: sitedeki kart görünümü
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((28, 28, W - 28, H - 28), radius=28, outline=(38, 38, 48), width=2)
    return img


def label_for(parts, lang):
    key = parts[0] if parts else "_"
    if key in LABELS:
        return LABELS[key][lang]
    return LABELS["_"][lang]


def upper(text, lang):
    """Türkçede i → İ, ı → I (str.upper() bunu bilmez)."""
    if lang == "tr":
        text = text.replace("i", "İ").replace("ı", "I")
    return text.upper()


def render(title, label, path, lang):
    img = background()
    d = ImageDraw.Draw(img)
    logo = Image.open(LOGO).convert("RGBA").resize((72, 72), Image.LANCZOS)
    img.paste(logo, (80, 76), logo)
    brand = Face("geist", 34, 600)
    brand.draw(d, (168, 92), "Wawe Journal", (240, 240, 245))
    # etiket ve adres de Geist: sitede eşit genişlikli font yok (Geist Mono 2026-12-06'da kaldırıldı)
    lab = Face("geist", 24, 600)
    lab.draw(d, (82, 214), upper(label, lang), (185, 175, 255))
    # Başlık: sığana kadar küçült (en fazla 3 satır, alt satırdaki adrese değmeden: y ≤ 500)
    # Tek bir uzun kelime (ör. "Drawdown-Recovery-Rechner") bölünemez: her satırın genişliği de sığmalı.
    for size in (76, 68, 62, 56, 50, 46, 42, 38):
        face = Face("geist", size, 640)
        lines = wrap(face, title, W - 170)
        fits = all(face.width(l) <= W - 170 for l in lines)
        if fits and len(lines) <= 3 and 262 + len(lines) * int(size * 1.16) <= 500:
            break
    y = 262
    for line in lines[:3]:
        face.draw(d, (80, y), line, (250, 250, 252))
        y += int(size * 1.16)
    foot = Face("geist", 22, 500)
    foot.draw(d, (82, H - 96), "wawejournal.com", (150, 150, 165))
    out = OUT / (path + ".jpg")
    out.parent.mkdir(parents=True, exist_ok=True)
    img.save(out, "JPEG", quality=78, optimize=True, progressive=True)
    return out


def main():
    sm = (DIST / "sitemap.xml").read_text(encoding="utf-8")
    locs = re.findall(r"<loc>https://wawejournal\.com/([^<]*)</loc>", sm)
    made = set()
    for rel in locs:
        rel = rel.strip("/")
        parts = rel.split("/") if rel else []
        lang = "en"
        if parts and parts[0] in ("tr", "de"):
            lang, parts = parts[0], parts[1:]
        if "/".join(parts) in SKIP:
            continue
        page = DIST / (rel + ".html") if (DIST / (rel + ".html")).exists() else DIST / rel / "index.html"
        h = page.read_text(encoding="utf-8")
        m = re.search(r'<meta property="og:title" content="([^"]*)"', h)
        title = html.unescape(m.group(1)) if m else rel
        title = re.sub(r"\s*[|–-]\s*Wawe Journal\s*$", "", title).strip()
        out = render(title, label_for(parts, lang), rel, lang)
        made.add(out.resolve())
    # Sitemap'te artık olmayan sayfaların görselleri
    removed = 0
    for f in OUT.rglob("*.jpg"):
        if f.resolve() not in made:
            f.unlink()
            removed += 1
    total = sum(f.stat().st_size for f in made)
    print(f"[og] {len(made)} görsel, toplam {total // 1024} KB, silinen {removed}")


if __name__ == "__main__":
    sys.exit(main())
