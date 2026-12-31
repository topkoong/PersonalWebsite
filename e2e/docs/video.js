// Turns what Playwright records into MP4, because that plays everywhere. Needs ffmpeg
// (`brew install ffmpeg` on a Mac).
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';

const FOLDER = 'docs/videos';
export const VIDEO_SIZE = { width: 1280, height: 860 };

/** A small moving picture of the video, because GitHub doesn't play videos inside a document. */
export function makePreview(name) {
  const colors = 'split[a][b];[a]palettegen=max_colors=64[p];[b][p]paletteuse=dither=none';
  const filter = `fps=5,setpts=PTS/1.5,scale=800:-1:flags=lanczos,${colors}`;
  execFileSync('ffmpeg', [
    '-y',
    '-v',
    'error',
    '-i',
    `${FOLDER}/${name}.mp4`,
    '-vf',
    filter,
    `${FOLDER}/${name}.gif`,
  ]);
}

/** Starts recording the page. Call the function it returns to stop and save the video. */
export async function record(page, name, hasPreview = false) {
  mkdirSync(FOLDER, { recursive: true });
  const recording = `${FOLDER}/${name}.webm`;
  await page.screencast.start({ path: recording, size: VIDEO_SIZE, quality: 100 });
  return async () => {
    await page.screencast.stop();
    const settings = '-c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -r 25 -movflags +faststart -an';
    execFileSync('ffmpeg', [
      '-y',
      '-v',
      'error',
      '-i',
      recording,
      ...settings.split(' '),
      `${FOLDER}/${name}.mp4`,
    ]);
    rmSync(recording);
    if (hasPreview) makePreview(name);
  };
}
