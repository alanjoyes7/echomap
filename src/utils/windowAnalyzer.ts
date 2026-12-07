const samples: number[] = [];

export function addSample(z: number) {
  samples.push(Math.abs(z));

  if (samples.length > 10) {
    samples.shift();
  }

  return [...samples];
}

export function getPeak() {
  if (samples.length === 0) {
    return 0;
  }

  return Math.max(...samples);
}

export function getAverage() {
  if (samples.length === 0) {
    return 0;
  }

  return samples.reduce((a, b) => a + b, 0) / samples.length;
}

export function getHighSamples(threshold = 1.5) {
  return samples.filter((s) => s > threshold).length;
}

export function resetSamples() {
  samples.length = 0;
}
