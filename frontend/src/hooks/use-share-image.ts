import { useRef, useCallback, type RefObject } from "react";
import { toPng } from "html-to-image";
import { toast } from "sonner";

interface ShareImageOptions {
  fileName?: string;
  quality?: number;
  width?: number;
  height?: number;
}

export function useShareImage() {
  const shareRef = useRef<HTMLDivElement>(null);

  const downloadImage = useCallback(async (options: ShareImageOptions = {}) => {
    if (!shareRef.current) {
      console.error("❌ No share ref available");
      return null;
    }

    const {
      fileName = "unposted-share",
      quality = 1,
      width = 400,
      height = 700,
    } = options;

    try {
      const originalDisplay = shareRef.current.style.display;
      shareRef.current.style.display = "block";
      shareRef.current.style.position = "fixed";
      shareRef.current.style.top = "0";
      shareRef.current.style.left = "0";
      shareRef.current.style.zIndex = "9999";
      shareRef.current.style.opacity = "1";

      await new Promise((resolve) => setTimeout(resolve, 100));

      console.log("🎨 Generating image...");

      const dataUrl = await toPng(shareRef.current, {
        quality,
        width,
        height,
        pixelRatio: 2,
        cacheBust: true,
        style: {
          transform: "none",
        },
      });

      shareRef.current.style.display = originalDisplay;
      shareRef.current.style.position = "";
      shareRef.current.style.top = "";
      shareRef.current.style.left = "";
      shareRef.current.style.zIndex = "";
      shareRef.current.style.opacity = "";

      const link = document.createElement("a");
      link.download = `${fileName}-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();

      toast.success("Image saved successfully!");
      return dataUrl;
    } catch (error) {
      toast.error("Failed to create share image.");
      return null;
    }
  }, []);

  return {
    shareRef: shareRef as RefObject<HTMLDivElement>,
    downloadImage,
  };
}
