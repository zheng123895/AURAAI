import React, { useRef, useState, useEffect, useCallback } from 'react';
import { UploadIcon, RefreshIcon } from './Icons';
import { Language } from '../types';
import { getT } from '../translations';

interface CameraCaptureProps {
  onCapture: (imageSrc: string) => void;
  onBack: () => void;
  instructionText: string;
  lang: Language;
}

const CameraCapture: React.FC<CameraCaptureProps> = ({ onCapture, onBack, instructionText, lang }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string>('');
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [isProcessing, setIsProcessing] = useState(false);
  const t = getT(lang);

  // Helper: Resize and Compress Image with Strict Center Crop
  const processImage = (source: CanvasImageSource, srcWidth: number, srcHeight: number): string => {
      const QUALITY = 0.85; 
      const OUTPUT_WIDTH = 600;
      const OUTPUT_HEIGHT = 800; // 3:4 Aspect Ratio

      // Calculate Crop Dimensions (Center Crop)
      let cropWidth, cropHeight, startX, startY;

      const srcRatio = srcWidth / srcHeight;
      const targetRatio = OUTPUT_WIDTH / OUTPUT_HEIGHT;

      if (srcRatio > targetRatio) {
          // Video is wider than target
          cropHeight = srcHeight;
          cropWidth = cropHeight * targetRatio;
          startX = (srcWidth - cropWidth) / 2;
          startY = 0;
      } else {
          // Video is taller
          cropWidth = srcWidth;
          cropHeight = cropWidth / targetRatio;
          startX = 0;
          startY = (srcHeight - cropHeight) / 2;
      }

      // Zoom adjustment:
      const ZOOM_FACTOR = 0.95; 
      const zoomedWidth = cropWidth * ZOOM_FACTOR;
      const zoomedHeight = cropHeight * ZOOM_FACTOR;
      const zoomedStartX = startX + (cropWidth - zoomedWidth) / 2;
      const zoomedStartY = startY + (cropHeight - zoomedHeight) / 2;

      const canvas = document.createElement('canvas');
      canvas.width = OUTPUT_WIDTH;
      canvas.height = OUTPUT_HEIGHT;
      const ctx = canvas.getContext('2d');
      
      if (!ctx) throw new Error("Could not get canvas context");
      
      // Fill white first
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, OUTPUT_WIDTH, OUTPUT_HEIGHT);
      
      // Mirror if user facing
      if (facingMode === 'user') {
          ctx.translate(OUTPUT_WIDTH, 0);
          ctx.scale(-1, 1);
      }

      // Draw strictly the cropped area
      ctx.drawImage(
          source, 
          zoomedStartX, zoomedStartY, zoomedWidth, zoomedHeight, // Source crop
          0, 0, OUTPUT_WIDTH, OUTPUT_HEIGHT // Destination
      );

      return canvas.toDataURL('image/jpeg', QUALITY);
  };

  const startCamera = useCallback(async () => {
    try {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      const newStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false
      });
      setStream(newStream);
      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
      }
      setError('');
    } catch (err) {
      console.error("Camera error:", err);
      setError(t.camPermission);
    }
  }, [facingMode, t]);

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [facingMode]);

  const handleCapture = () => {
    if (videoRef.current && !isProcessing) {
        try {
            setIsProcessing(true);
            const imageSrc = processImage(
                videoRef.current, 
                videoRef.current.videoWidth, 
                videoRef.current.videoHeight
            );
            onCapture(imageSrc);
        } catch (e) {
            console.error(e);
            setError("Error processing image.");
        } finally {
            setIsProcessing(false);
        }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsProcessing(true);
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          const img = new Image();
          img.src = reader.result;
          img.onload = () => {
             try {
                 onCapture(processImage(img, img.width, img.height));
             } catch (err) {
                 console.error("Resize failed", err);
                 onCapture(reader.result as string);
             } finally {
                 setIsProcessing(false);
             }
          };
          img.onerror = () => {
              setError("Failed to load image");
              setIsProcessing(false);
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleCamera = () => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
  };

  return (
    <div className="flex flex-col h-full bg-black relative">
      <style>{`
        @keyframes scan {
          0% { top: 0%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        .animate-scan {
          animation: scan 2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
      `}</style>

      {/* Header Instruction */}
      <div className="absolute top-0 left-0 right-0 p-4 pt-10 z-20 flex items-center justify-center pointer-events-none">
        <span className="text-white font-mono font-medium text-xs bg-white/10 border border-white/20 px-5 py-2 rounded-full backdrop-blur-md shadow-[0_0_15px_rgba(255,255,255,0.1)] uppercase tracking-widest">
           {t.camReady}
        </span>
      </div>
      
      {/* Switch Camera Button */}
      <div className="absolute top-8 right-6 z-30">
        <button onClick={toggleCamera} className="text-white p-3 rounded-full bg-black/40 hover:bg-white/10 backdrop-blur-md border border-white/10 transition-colors">
          <RefreshIcon />
        </button>
      </div>

      {/* Camera View */}
      <div className="flex-1 relative overflow-hidden flex items-center justify-center bg-black">
        {error ? (
          <div className="text-white text-center p-6 z-30">
            <p className="mb-4 text-red-400">{error}</p>
          </div>
        ) : (
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            className={`w-full h-full object-cover transition-opacity duration-300 ${isProcessing ? 'opacity-50' : 'opacity-100'} ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
          />
        )}
        <canvas ref={canvasRef} className="hidden" />
        
        {/* Processing Indicator */}
        {isProcessing && (
            <div className="absolute inset-0 flex items-center justify-center z-50">
                <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-white shadow-[0_0_20px_rgba(255,255,255,0.5)]"></div>
            </div>
        )}
        
        {/* MASK OVERLAY & SCANNER */}
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            
            {/* The Cutout / Viewfinder - LARGER SIZE */}
            <div className="relative z-10 w-[85vw] max-w-[400px] aspect-[3/4] bg-transparent shadow-[0_0_0_9999px_rgba(0,0,0,0.3)] rounded-3xl border border-white/40 overflow-hidden">
                
                {/* Scanner Line - High brightness */}
                <div className="absolute left-0 right-0 h-1 bg-white shadow-[0_0_25px_rgba(255,255,255,1)] animate-scan z-20 opacity-80"></div>

                {/* Tech Corners - White for high contrast */}
                <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-white rounded-tl-xl shadow-[-2px_-2px_10px_rgba(255,255,255,0.3)]"></div>
                <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-white rounded-tr-xl shadow-[2px_-2px_10px_rgba(255,255,255,0.3)]"></div>
                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-white rounded-bl-xl shadow-[-2px_2px_10px_rgba(255,255,255,0.3)]"></div>
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-white rounded-br-xl shadow-[2px_2px_10px_rgba(255,255,255,0.3)]"></div>
                
                {/* Central Crosshair - Very subtle white */}
                <div className="absolute top-1/2 left-1/2 w-8 h-[1px] bg-white/40 -translate-x-1/2"></div>
                <div className="absolute top-1/2 left-1/2 w-[1px] h-8 bg-white/40 -translate-y-1/2"></div>

                {/* Guide Text */}
                <div className="absolute bottom-4 left-0 right-0 text-center">
                    <p className="text-[10px] text-white/90 font-mono tracking-[0.3em] uppercase animate-pulse shadow-black drop-shadow-md">{t.camScanning}</p>
                </div>
            </div>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-black p-8 pb-12 flex justify-around items-center border-t border-white/10 z-20 shadow-[0_-10px_40px_rgba(0,0,0,0.8)]">
         <label className={`cursor-pointer text-white/60 hover:text-white transition-colors flex flex-col items-center gap-2 ${isProcessing ? 'pointer-events-none opacity-50' : ''}`}>
            <div className="p-3 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
                <UploadIcon />
            </div>
            <span className="text-[10px] font-mono tracking-wider uppercase">{t.camAlbum}</span>
            <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" disabled={isProcessing} />
         </label>

         <button 
           onClick={handleCapture}
           disabled={isProcessing}
           className="w-20 h-20 rounded-full border-2 border-white/40 flex items-center justify-center relative group active:scale-95 transition-all"
         >
           <div className="absolute inset-0 rounded-full border border-white/60 scale-110 opacity-0 group-hover:opacity-100 transition-all duration-500"></div>
           <div className="w-16 h-16 bg-white rounded-full shadow-[0_0_20px_rgba(255,255,255,0.6)] group-hover:shadow-[0_0_35px_rgba(255,255,255,0.8)] transition-shadow"></div>
         </button>

         <div className="w-12"></div>
      </div>
    </div>
  );
};

export default CameraCapture;
