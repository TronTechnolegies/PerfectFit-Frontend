import React, { useEffect, useState } from "react";

import api from "../../api/backendApi";

function getMediaPath(src) {

  if (!src || typeof src !== "string") {
    return null;
  }

  try {

    const url = new URL(
      src,
      window.location.origin
    );

    if (url.pathname.startsWith("/api/media/")) {

      return url.pathname.replace(
        "/api/media/",
        "/media/"
      );
    }

    if (url.pathname.startsWith("/media/")) {
      return url.pathname;
    }

    return null;

  } catch {
    return null;
  }
}

export default function ProtectedImage({
  src,
  alt = "",
  className = "",
  ...props
}) {

  const [loadedImage, setLoadedImage] = useState(null);

  const mediaPath = getMediaPath(src);

  useEffect(() => {

    if (!mediaPath) return;

    const controller = new AbortController();

    let objectUrl = null;
    let active = true;

    const loadImage = async () => {

      try {

        const response = await api.get(mediaPath, {
          responseType: "blob",
          signal: controller.signal,
        });

        if (!active) return;

        objectUrl = URL.createObjectURL(response.data);

        setLoadedImage({
          source: src,
          url: objectUrl,
        });

      } catch (error) {

        if (active) {
          setLoadedImage(null);
        }
      }
    };

    loadImage();

    return () => {

      active = false;

      controller.abort();

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };

  }, [src, mediaPath]);

  const imageSrc = mediaPath
    ? loadedImage?.source === src
      ? loadedImage.url
      : null
    : src;

  if (!imageSrc) {

    return (
      <div
        className={`${className} bg-gray-100 flex items-center justify-center`}
      >
        <span className="text-xs text-gray-400">
          No Image
        </span>
      </div>
    );
  }

  return (
    <img
      {...props}
      src={imageSrc}
      alt={alt}
      className={className}
    />
  );
}