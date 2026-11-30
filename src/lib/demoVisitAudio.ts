/**
 * Shared clinic-visit audio session.
 * Must be started from a user gesture (Start visit click) so browsers allow playback.
 */

export type DemoVisitAudioSession = {
  audio: HTMLAudioElement;
  ctx: AudioContext;
  analyser: AnalyserNode;
  src: string;
};

let session: DemoVisitAudioSession | null = null;

function getAudioContextClass(): typeof AudioContext {
  return (
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext })
      .webkitAudioContext
  );
}

/** Call from the Start visit button click — starts audible playback immediately. */
export async function startDemoVisitAudio(
  src: string,
): Promise<DemoVisitAudioSession> {
  await stopDemoVisitAudio();

  const audio = new Audio();
  audio.preload = "auto";
  audio.setAttribute("playsinline", "true");
  audio.volume = 1;
  audio.src = src;

  const Ctx = getAudioContextClass();
  const ctx = new Ctx();
  if (ctx.state === "suspended") await ctx.resume();

  const source = ctx.createMediaElementSource(audio);
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 64;
  analyser.smoothingTimeConstant = 0.72;
  source.connect(analyser);
  analyser.connect(ctx.destination);

  await new Promise<void>((resolve, reject) => {
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      audio.removeEventListener("canplay", onReady);
      audio.removeEventListener("canplaythrough", onReady);
      audio.removeEventListener("error", onError);
      resolve();
    };
    const onReady = () => done();
    const onError = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      reject(new Error("Audio failed to load"));
    };
    const timer = window.setTimeout(done, 2500);
    audio.addEventListener("canplay", onReady);
    audio.addEventListener("canplaythrough", onReady);
    audio.addEventListener("error", onError);
    audio.load();
    if (audio.readyState >= 2) done();
  });

  await audio.play();

  session = { audio, ctx, analyser, src };
  return session;
}

export function getDemoVisitAudio(): DemoVisitAudioSession | null {
  return session;
}

export async function ensureDemoVisitAudioPlaying(
  src: string,
): Promise<DemoVisitAudioSession | null> {
  if (session?.src === src && !session.audio.ended) {
    if (session.ctx.state === "suspended") await session.ctx.resume();
    if (session.audio.paused) {
      try {
        await session.audio.play();
      } catch {
        return null;
      }
    }
    return session;
  }
  try {
    return await startDemoVisitAudio(src);
  } catch {
    return null;
  }
}

export async function stopDemoVisitAudio() {
  if (!session) return;
  const { audio, ctx } = session;
  session = null;
  try {
    audio.onended = null;
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
  } catch {
    /* ignore */
  }
  try {
    await ctx.close();
  } catch {
    /* ignore */
  }
}
