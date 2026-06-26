function writeString(view: DataView, offset: number, value: string) {
  for (let index = 0; index < value.length; index += 1) {
    view.setUint8(offset + index, value.charCodeAt(index));
  }
}

function makeWav(slug: string) {
  const sampleRate = 44100;
  const durationSeconds = 3;
  const samples = sampleRate * durationSeconds;
  const buffer = new ArrayBuffer(44 + samples * 2);
  const view = new DataView(buffer);
  const freq = 180 + ([...slug].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 280);

  writeString(view, 0, "RIFF");
  view.setUint32(4, 36 + samples * 2, true);
  writeString(view, 8, "WAVE");
  writeString(view, 12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(view, 36, "data");
  view.setUint32(40, samples * 2, true);

  for (let i = 0; i < samples; i += 1) {
    const t = i / sampleRate;
    const envelope = Math.min(1, i / 3000, (samples - i) / 8000);
    const value =
      Math.sin(2 * Math.PI * freq * t) * 0.24 +
      Math.sin(2 * Math.PI * (freq * 1.5) * t) * 0.12;
    view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, value * envelope)) * 32767, true);
  }

  return buffer;
}

export async function GET(_: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  return new Response(makeWav(slug), {
    headers: {
      "Content-Type": "audio/wav",
      "Cache-Control": "public, max-age=86400"
    }
  });
}
