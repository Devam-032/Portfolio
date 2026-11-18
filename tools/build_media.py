"""Reproducible media prep. Writes only into ../assets/ (relative to this file).

Run from anywhere (isolated mode, requires Pillow and ffmpeg on PATH):

  python -I tools/build_media.py \
      --parking "C:/Users/devam/Downloads/image.png" \
      --rover "C:/Achievements and Accomplishments/GUJCOST/Image of final Rover.jpg" \
      --irc-video "C:/Achievements and Accomplishments/IRC 2K23/VIDEO_Presentation.mov" \
      [--irc-time 45]

Inputs already inside assets/ (headshot.webp, scan-to-plan.gif, carla-control.mp4,
agastya-rover.jpg) are processed from their current state; the GIF and the
original CARLA MP4 are skipped if the outputs already exist and the sources are gone.
Outputs: field-texture.jpg, headshot.jpg, gujcost-rover.jpg, irc-frame.jpg,
scan-to-plan.mp4/.jpg, carla-control.mp4/.jpg, og.png, and a recompressed agastya-rover.jpg.
"""
import argparse, os, shutil, subprocess, tempfile
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

ASSETS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
A = lambda n: os.path.join(ASSETS, n)


def hexrgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def fit(im, maxside):
    im = ImageOps.exif_transpose(im).convert('RGB')
    s = maxside / max(im.size)
    return im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS) if s < 1 else im


def field_texture(src):
    im = Image.open(src).convert('RGB').crop((1118, 122, 1506, 794))
    g = ImageOps.autocontrast(ImageOps.grayscale(im), cutoff=1)
    g = ImageOps.colorize(g, hexrgb('#132a3f'), hexrgb('#9fb0c0'))
    g.filter(ImageFilter.GaussianBlur(2)).save(A('field-texture.jpg'), quality=70, optimize=True)


def ff(*args):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *args], check=True)


def encode(src, dst, extra_in=()):
    ff(*extra_in, '-i', src, '-an', '-vf', "scale='min(1280,iw)':-2,format=yuv420p",
       '-c:v', 'libx264', '-crf', '28', '-preset', 'slow', '-pix_fmt', 'yuv420p',
       '-movflags', '+faststart', dst)


def poster(video, dst, t):
    ff('-ss', str(t), '-i', video, '-frames:v', '1', '-vf', "scale='min(1280,iw)':-2", '-q:v', '4', dst)


def og():
    W, H = 1200, 630
    im = Image.new('RGB', (W, H), hexrgb('#fbfcfd'))
    d = ImageDraw.Draw(im)
    for x in range(0, W, 22): d.line([(x, 0), (x, H)], fill=hexrgb('#e9eef3'))
    for y in range(0, H, 22): d.line([(0, y), (W, y)], fill=hexrgb('#e9eef3'))
    ink = hexrgb('#14202c')
    serif = ImageFont.truetype('C:/Windows/Fonts/georgia.ttf', 68)
    mono = ImageFont.truetype('C:/Windows/Fonts/consola.ttf', 30)
    d.rectangle([80, 150, 1120, 152], fill=ink)
    for i, line in enumerate(['Control and estimation,', 'validated beyond simulation.']):
        d.text((80, 190 + i * 88), line, font=serif, fill=ink)
    d.text((80, 440), 'Devam Shah \u00b7 Autonomous Systems', font=mono, fill=ink)
    d.rectangle([80, 500, 1120, 501], fill=ink)
    im.save(A('og.png'), optimize=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--parking', required=True)
    ap.add_argument('--rover', required=True)
    ap.add_argument('--irc-video', required=True)
    ap.add_argument('--irc-time', type=float, default=45)
    a = ap.parse_args()

    field_texture(a.parking)
    if os.path.exists(A('headshot.webp')):
        Image.open(A('headshot.webp')).convert('RGB').save(A('headshot.jpg'), quality=88, optimize=True)
    fit(Image.open(a.rover), 1600).save(A('gujcost-rover.jpg'), quality=82, optimize=True)
    ag = Image.open(A('agastya-rover.jpg')); ag.load()
    fit(ag, 1600).save(A('agastya-rover.jpg'), quality=82, optimize=True)

    with tempfile.TemporaryDirectory() as t:
        frame = os.path.join(t, 'irc.png')
        ff('-ss', str(a.irc_time), '-i', a.irc_video, '-frames:v', '1', frame)
        fit(Image.open(frame), 1400).save(A('irc-frame.jpg'), quality=78, optimize=True, progressive=True)

        if os.path.exists(A('scan-to-plan.gif')):
            encode(A('scan-to-plan.gif'), A('scan-to-plan.mp4'))
            poster(A('scan-to-plan.mp4'), A('scan-to-plan.jpg'), 4)

        carla = A('carla-control.mp4')
        if os.path.getsize(carla) > 4 * 1024 * 1024:  # original not yet re-encoded
            tmp = os.path.join(t, 'carla.mp4')
            encode(carla, tmp, extra_in=('-t', '12'))
            shutil.copyfile(tmp, carla)
        poster(carla, A('carla-control.jpg'), 3)
    og()


if __name__ == '__main__':
    main()
