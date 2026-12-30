import { useEffect, useRef, useState } from 'react';
import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';

export function useFaceBodyTracker(videoRef, isActive) {
  const landmarkerRef = useRef(null);
  const rafRef = useRef(null);
  const statsRef = useRef({
    totalFrames: 0,
    eyeContactFrames: 0,
    stableHeadFrames: 0,
    smileSum: 0
  });

  const [visionReady, setVisionReady] = useState(false);
  const [liveMetrics, setLiveMetrics] = useState({
    faceDetected: false,
    eyeContactPct: 0,
    headStabilityPct: 0,
    smilePct: 0
  });

  useEffect(() => {
    if (!isActive || landmarkerRef.current) return;

    let cancelled = false;
    (async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
        );
        const landmarker = await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
            delegate: 'GPU'
          },
          outputFaceBlendshapes: true,
          runningMode: 'VIDEO',
          numFaces: 1
        });
        if (!cancelled) {
          landmarkerRef.current = landmarker;
          setVisionReady(true);
        }
      } catch (err) {
        console.warn('MediaPipe vision load failed:', err);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isActive]);

  useEffect(() => {
    if (!isActive || !visionReady) return;

    let lastVideoTime = -1;

    const analyzeFrame = () => {
      const video = videoRef.current;
      const landmarker = landmarkerRef.current;

      if (video && landmarker && video.readyState >= 2 && video.currentTime !== lastVideoTime) {
        lastVideoTime = video.currentTime;
        const result = landmarker.detectForVideo(video, performance.now());

        if (result.faceLandmarks && result.faceLandmarks.length > 0) {
          const lm = result.faceLandmarks[0];
          const nose = lm[1];
          const leftEye = lm[33];
          const rightEye = lm[263];

          statsRef.current.totalFrames += 1;

          // 1) تواصل العيون مع الكاميرا
          const eyeCenterX = (leftEye.x + rightEye.x) / 2;
          const isLookingAtCam =
            Math.abs(nose.x - eyeCenterX) < 0.045 &&
            nose.x > 0.3 &&
            nose.x < 0.7;
          if (isLookingAtCam) statsRef.current.eyeContactFrames += 1;

          // 2) ثبات واستقامة الرأس
          const headTilt = Math.abs(leftEye.y - rightEye.y);
          if (headTilt < 0.055) statsRef.current.stableHeadFrames += 1;

          // 3) الابتسامة والثقة
          let smileScore = 0;
          if (result.faceBlendshapes && result.faceBlendshapes[0]) {
            const cats = result.faceBlendshapes[0].categories;
            const smileL = cats.find((c) => c.categoryName === 'mouthSmileLeft')?.score || 0;
            const smileR = cats.find((c) => c.categoryName === 'mouthSmileRight')?.score || 0;
            smileScore = Math.min(1, (smileL + smileR) / 2);
          }
          statsRef.current.smileSum += smileScore;

          const total = statsRef.current.totalFrames;
          setLiveMetrics({
            faceDetected: true,
            eyeContactPct: Math.round((statsRef.current.eyeContactFrames / total) * 100),
            headStabilityPct: Math.round((statsRef.current.stableHeadFrames / total) * 100),
            smilePct: Math.round((statsRef.current.smileSum / total) * 100)
          });
        } else {
          setLiveMetrics((prev) => ({ ...prev, faceDetected: false }));
        }
      }

      rafRef.current = requestAnimationFrame(analyzeFrame);
    };

    rafRef.current = requestAnimationFrame(analyzeFrame);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isActive, visionReady, videoRef]);

  const resetMetrics = () => {
    statsRef.current = {
      totalFrames: 0,
      eyeContactFrames: 0,
      stableHeadFrames: 0,
      smileSum: 0
    };
    setLiveMetrics({
      faceDetected: false,
      eyeContactPct: 0,
      headStabilityPct: 0,
      smilePct: 0
    });
  };

  return { visionReady, liveMetrics, resetMetrics };
}