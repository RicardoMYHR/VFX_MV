"""Analyze onset strength and energy of the supplied instrumental interval."""
import json
import subprocess
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
TRACK = HERE.parent / '三年？三行！！.mp3'
START, END, RATE = 115.35, 134 + 38 / 60, 22050


def main():
    # Decode with a little context so the first and last onsets remain visible.
    base = START - 0.6
    raw = subprocess.check_output([
        'ffmpeg', '-v', 'error', '-ss', str(base), '-i', str(TRACK),
        '-t', str(END - base + .3), '-ac', '1', '-ar', str(RATE),
        '-f', 'f32le', '-'
    ])
    y = np.frombuffer(raw, dtype='<f4')
    nfft, hop = 1024, 110
    padded = np.pad(y, (nfft // 2, nfft // 2))
    frames = np.lib.stride_tricks.sliding_window_view(padded, nfft)[::hop]
    mag = np.abs(np.fft.rfft(frames * np.hanning(nfft), axis=1))
    # Compress dynamic range and measure positive spectral changes.
    scale = np.maximum(np.median(mag, axis=0), 1e-5)
    spec = np.log1p(mag / scale)
    diff = np.maximum(spec[2:] - spec[:-2], 0).mean(axis=1)
    flux = np.r_[0., 0., diff]
    times = np.arange(len(flux)) * hop / RATE + base - START
    energy = np.sqrt(np.mean(frames.astype(np.float64) ** 2, axis=1))
    dt = hop / RATE
    active = (times >= 0) & (times < END - START)
    f = flux[active]
    # Search fractional lags by scoring a continuous beat grid against flux.
    ts = times[active]
    f = np.maximum(f - np.percentile(f, 40), 0)
    tempos = np.arange(90., 161., .1)
    phases = np.exp(2j * np.pi * ts[:, None] * tempos[None, :] / 60)
    scores = np.abs(f @ phases)
    bpm = float(tempos[np.argmax(scores)])
    period = 60 / bpm
    phase = np.angle(np.sum(f * np.exp(2j * np.pi * ts / period)))
    first = float((phase * period / (2 * np.pi)) % period)
    # Local peaks, ranked by a robust upper percentile for visual intensity.
    peaks = []
    for i in range(4, len(flux) - 4):
        if not active[i] or flux[i] != np.max(flux[i-4:i+5]):
            continue
        if flux[i] < np.percentile(flux[active], 77):
            continue
        peaks.append(i)
    norm = np.max(flux[peaks]) if peaks else 1
    hits = [[round(float(times[i]), 3), round(float(min(1, flux[i] / norm)), 3)]
            for i in peaks]
    # Keep the strongest events within each 90 ms to avoid doubled attacks.
    selected = []
    for t, strength in sorted(hits, key=lambda z: -z[1]):
        if all(abs(t - other[0]) >= .09 for other in selected):
            selected.append([t, strength])
    selected.sort()
    bins = []
    duration = END - START
    for lo in np.arange(0, duration, 1.):
        mask = (times >= lo) & (times < min(lo + 1, duration))
        bins.append([round(float(lo), 3), round(float(np.mean(energy[mask])), 4)])
    strong = sorted(selected, key=lambda z: -z[1])[:12]
    strong.sort()
    result = {
        'hits': selected, 'bpm': round(bpm, 1), 'first': round(first, 3),
        'origin': START, 'duration': round(duration, 6), 'energy_rms_per_second': bins,
        'visual_suggestions': {
            'strong_accents': strong,
            'reveal': [4.289],
            'joint_impacts': [7.287, 8.903, 11.672, 13.518, 14.441, 15.364, 16.287, 18.901],
            'short_holds': [[4.04, 4.289], [11.42, 11.672], [18.75, 18.901]],
            'note': 'Seconds relative to origin. Suggested visual cuts and holds are editorial choices based on the detected attacks.'
        }
    }
    (HERE / 'beats.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print('bpm', result['bpm'], 'first', result['first'], 'hits', len(selected), 'strong', strong)


if __name__ == '__main__':
    main()
