
import { useEffect, useState } from "react";
import {
  FilesetResolver,
  HandLandmarker,
} from "@mediapipe/tasks-vision";

interface FingerPosition {
  x: number;
  y: number;
}

function useHandTracking(
  videoRef: React.RefObject<HTMLVideoElement | null>
) {
  const [indexFinger, setIndexFinger] =
    useState<FingerPosition | null>(null);

  useEffect(() => {
    let handLandmarker: HandLandmarker | null = null;
    let animationFrameId = 0;
    let isActive = true;

    const initializeHandTracking = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );

        if (!isActive) return;

        handLandmarker = await HandLandmarker.createFromOptions(
          vision,
          {
            baseOptions: {
              modelAssetPath:
                "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
              delegate: "GPU",
            },
            runningMode: "VIDEO",
            numHands: 1,
            minHandDetectionConfidence: 0.35,
            minHandPresenceConfidence: 0.35,
            minTrackingConfidence: 0.35,
          }
        );

        if (!isActive) {
          handLandmarker.close();
          return;
        }

        const detectHand = () => {
          const video = videoRef.current;

          if (video && video.readyState >= 2 && handLandmarker) {
            const results = handLandmarker.detectForVideo(
              video,
              performance.now()
            );

            if (results.landmarks.length > 0) {
              const fingertip = results.landmarks[0][8];

              setIndexFinger({
                x: fingertip.x,
                y: fingertip.y,
              });
            } else {
              setIndexFinger(null);
            }
          }

          if (isActive) {
            animationFrameId = requestAnimationFrame(detectHand);
          }
        };

        detectHand();
      } catch (error) {
        console.error("Hand tracking initialization failed:", error);
      }
    };

    initializeHandTracking();

    return () => {
      isActive = false;
      cancelAnimationFrame(animationFrameId);
      handLandmarker?.close();
    };
  }, [videoRef]);

  return { indexFinger };
}

export default useHandTracking;
