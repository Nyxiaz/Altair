
import { useEffect, useRef } from "react";
import useHandTracking from "../hooks/useHandTracking";

function CameraView() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const { indexFinger } = useHandTracking(videoRef);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let isActive = true;

    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });

        if (videoRef.current && isActive) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error("Camera access failed:", error);
      }
    };

    startCamera();

    return () => {
      isActive = false;
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  return (
    <div>
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: "640px",
          overflow: "hidden",
        }}
      >
        {/* Webcam Preview */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          style={{
            width: "100%",
            display: "block",
            transform: "scaleX(-1)",
          }}
        />

        {/* Custom SVG Drawing Cursor */}
        {indexFinger && (
          <img
            src="/cursor.svg"
            alt=""
            draggable={false}
            style={{
              position: "absolute",
              left: `${(1 - indexFinger.x) * 100}%`,
              top: `${indexFinger.y * 100}%`,
              width: "44px",
              height: "44px",
              objectFit: "contain",
              transform: "translate(-50%, -50%)",
              pointerEvents: "none",
              zIndex: 10,
              userSelect: "none",
            }}
          />
        )}
      </div>

      {/* Hand Tracking Status */}
      <p>
        {indexFinger
          ? `Hand detected | X: ${(indexFinger.x * 100).toFixed(1)}% | Y: ${(indexFinger.y * 100).toFixed(1)}%`
          : "No hand detected"}
      </p>
    </div>
  );
}

export default CameraView;
