"use client";

import { useEffect, useRef, useState } from "react";

type FrameSet = {
  frameWidth: number;
  frameHeight: number;
  columns: number;
  rows: number;
  frameCount: number;
  sheetCount: number;
  path: string;
};

const desktopFrames: FrameSet = {
  frameWidth: 1120,
  frameHeight: 630,
  columns: 3,
  rows: 4,
  frameCount: 80,
  sheetCount: 7,
  path: "/seq/d-",
};

const mobileFrames: FrameSet = {
  frameWidth: 720,
  frameHeight: 405,
  columns: 3,
  rows: 4,
  frameCount: 80,
  sheetCount: 7,
  path: "/seq/m-",
};

const storySteps = [
  {
    label: "MEXANIZM",
    title: "Yuzlab mayda qism — bitta maqsad.",
    description:
      "Tishli g'ildiraklar, prujinalar va nozik detallar bir maromda ishlaydi. Har bir qism aniqlik uchun yaratilgan.",
  },
  {
    label: "UYG'UNLIK",
    title: "Har bir detal o'z o'rnida.",
    description:
      "Korpus, siferblat va mexanizm uyg'unlashganda, texnik aniqlik kundalik uslubga aylanadi.",
  },
  {
    label: "SIZNING VAQTINGIZ",
    title: "Vaqtdan ko'proq narsa.",
    description:
      "Soat — didingiz va xarakteringizning bir qismi. O'zingizga mosini toping.",
  },
];

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export default function ScrollWatchStory() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const sectionElement = sectionRef.current;
    const canvasElement = canvasRef.current;
    if (!sectionElement || !canvasElement) return;
    const section: HTMLElement = sectionElement;
    const canvas: HTMLCanvasElement = canvasElement;

    const canvasContext = canvas.getContext("2d");
    if (!canvasContext) {
      console.error("Watch sequence canvas is unavailable.");
      return;
    }
    const context: CanvasRenderingContext2D = canvasContext;

    let frameSet = window.innerWidth < 900 ? mobileFrames : desktopFrames;
    let loadedSheets: (HTMLImageElement | null)[] = new Array(frameSet.sheetCount).fill(null);
    let pendingSheets = new Set<number>();
    let generation = 0;
    let currentProgress = 0;
    let targetProgress = 0;
    let animationFrame = 0;
    let visible = false;
    let lastStep = -1;
    let active = true;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    function resizeCanvas() {
      const bounds = canvas.getBoundingClientRect();
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.75);
      const width = Math.max(1, Math.round(bounds.width * pixelRatio));
      const height = Math.max(1, Math.round((width * frameSet.frameHeight) / frameSet.frameWidth));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "high";
    }

    function sheetForFrame(frame: number) {
      return Math.floor(frame / (frameSet.columns * frameSet.rows));
    }

    function loadSheet(index: number) {
      if (
        index < 0 ||
        index >= frameSet.sheetCount ||
        loadedSheets[index] ||
        pendingSheets.has(index)
      ) {
        return;
      }

      pendingSheets.add(index);
      const image = new window.Image();
      const requestedSet = frameSet;
      const requestedGeneration = generation;
      image.decoding = "async";
      image.onload = () => {
        if (!active || requestedGeneration !== generation || requestedSet !== frameSet) return;
        pendingSheets.delete(index);
        const minimumWidth = frameSet.columns * frameSet.frameWidth;
        const minimumHeight = frameSet.rows * frameSet.frameHeight;
        if (image.naturalWidth < minimumWidth || image.naturalHeight < minimumHeight) {
          console.error(
            `Watch sequence sheet has unexpected dimensions: ${image.src}`,
          );
          return;
        }
        loadedSheets[index] = image;
        scheduleFrame();
      };
      image.onerror = () => {
        if (!active || requestedGeneration !== generation || requestedSet !== frameSet) return;
        pendingSheets.delete(index);
        console.error(`Watch sequence sheet failed to load: ${image.src}`);
      };
      image.src = `${frameSet.path}${index}.webp`;
    }

    function prepareNearbySheets(progress: number) {
      const currentSheet = sheetForFrame(
        Math.round(progress * (frameSet.frameCount - 1)),
      );
      loadSheet(currentSheet);
      loadSheet(currentSheet - 1);
      loadSheet(currentSheet + 1);

      loadedSheets.forEach((image, index) => {
        if (image && Math.abs(index - currentSheet) > 1) loadedSheets[index] = null;
      });
    }

    function drawFrame(frame: number, alpha: number) {
      const sheetIndex = sheetForFrame(frame);
      const sheet = loadedSheets[sheetIndex];
      if (!sheet) return false;

      const frameInSheet = frame % (frameSet.columns * frameSet.rows);
      const sourceX = (frameInSheet % frameSet.columns) * frameSet.frameWidth;
      const sourceY = Math.floor(frameInSheet / frameSet.columns) * frameSet.frameHeight;
      context.globalAlpha = alpha;
      context.drawImage(
        sheet,
        sourceX,
        sourceY,
        frameSet.frameWidth,
        frameSet.frameHeight,
        0,
        0,
        canvas.width,
        canvas.height,
      );
      return true;
    }

    function drawProgress(progress: number) {
      const frame = progress * (frameSet.frameCount - 1);
      const firstFrame = Math.floor(frame);
      const nextFrame = Math.min(firstFrame + 1, frameSet.frameCount - 1);
      const blend = frame - firstFrame;
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.globalAlpha = 1;

      const nextAvailable = Boolean(loadedSheets[sheetForFrame(nextFrame)]);
      const firstAvailable = Boolean(loadedSheets[sheetForFrame(firstFrame)]);
      if (nextFrame !== firstFrame && nextAvailable && firstAvailable) {
        drawFrame(firstFrame, 1 - blend);
        drawFrame(nextFrame, blend);
      } else if (firstAvailable) {
        drawFrame(firstFrame, 1);
      } else if (nextAvailable) {
        drawFrame(nextFrame, 1);
      }
      context.globalAlpha = 1;
    }

    function getTargetProgress() {
      if (reducedMotion.matches) return 1;
      const travel = Math.max(section.offsetHeight - window.innerHeight, 1);
      return clamp(-section.getBoundingClientRect().top / travel, 0, 1);
    }

    function renderFrame() {
      animationFrame = 0;
      targetProgress = getTargetProgress();
      if (reducedMotion.matches) {
        currentProgress = 1;
      } else {
        const difference = targetProgress - currentProgress;
        currentProgress =
          Math.abs(difference) < 0.0005
            ? targetProgress
            : currentProgress + difference * 0.16;
      }

      prepareNearbySheets(currentProgress);
      drawProgress(currentProgress);

      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${currentProgress})`;
      }

      const nextStep = Math.min(2, Math.floor(currentProgress * storySteps.length));
      if (nextStep !== lastStep) {
        lastStep = nextStep;
        setActiveStep(nextStep);
      }

      if (
        active &&
        visible &&
        !reducedMotion.matches &&
        Math.abs(targetProgress - currentProgress) >= 0.0005
      ) {
        animationFrame = window.requestAnimationFrame(renderFrame);
      }
    }

    function scheduleFrame() {
      if (active && visible && !animationFrame) {
        animationFrame = window.requestAnimationFrame(renderFrame);
      }
    }

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) scheduleFrame();
      },
      { rootMargin: "220px 0px" },
    );
    intersectionObserver.observe(section);

    function onResize() {
      const nextFrameSet = window.innerWidth < 900 ? mobileFrames : desktopFrames;
      if (nextFrameSet !== frameSet) {
        frameSet = nextFrameSet;
        generation += 1;
        loadedSheets = new Array(frameSet.sheetCount).fill(null);
        pendingSheets = new Set<number>();
        currentProgress = getTargetProgress();
      }
      resizeCanvas();
      scheduleFrame();
    }

    window.addEventListener("scroll", scheduleFrame, { passive: true });
    window.addEventListener("resize", onResize);
    reducedMotion.addEventListener("change", scheduleFrame);
    resizeCanvas();
    scheduleFrame();

    return () => {
      active = false;
      intersectionObserver.disconnect();
      window.removeEventListener("scroll", scheduleFrame);
      window.removeEventListener("resize", onResize);
      reducedMotion.removeEventListener("change", scheduleFrame);
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
    };
  }, []);

  const step = storySteps[activeStep];

  return (
    <section
      className="watch-story"
      ref={sectionRef}
      aria-label="Soat mexanizmi va dizayni"
    >
      <div className="watch-story-stage">
        <div className="watch-story-progress" aria-hidden="true">
          <span ref={progressRef} />
        </div>
        <div className="watch-story-content">
          <div className="watch-story-copy" key={activeStep}>
            <p className="eyebrow"><span className="eyebrow-dot" /> {step.label}</p>
            <h2>{step.title}</h2>
            <p className="watch-story-description">{step.description}</p>
            <div
              className="watch-story-steps"
              role="progressbar"
              aria-label="Hikoya bo‘limi"
              aria-valuemin={1}
              aria-valuemax={storySteps.length}
              aria-valuenow={activeStep + 1}
            >
              {storySteps.map((item, index) => (
                <span
                  className={index === activeStep ? "active" : ""}
                  key={item.label}
                  aria-hidden="true"
                />
              ))}
            </div>
          </div>
          <div className="watch-story-art">
            <div className="watch-story-orbit" aria-hidden="true" />
            <div className="watch-story-canvas-wrap">
              <canvas
                ref={canvasRef}
                className="watch-story-canvas"
                role="img"
                aria-label="Scroll qilganda soat mexanizmi yig'ilishi"
              />
              <span className="sequence-caption" aria-hidden="true">WRISTWATCH / MEXANIZM</span>
            </div>
          </div>
        </div>
        <span className="watch-story-scroll" aria-hidden="true">BATAFSIL KO‘RISH <span>↓</span></span>
      </div>
    </section>
  );
}
