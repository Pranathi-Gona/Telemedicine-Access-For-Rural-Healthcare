import { useState } from "react";

// Shows a real image when it loads; otherwise renders the fallback node.
function ImageWithFallback({
  src,
  alt,
  fallback,
  className,
  style,
  eager = false,
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return fallback;
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      style={style}
      loading={eager ? "eager" : "lazy"}
      onError={() => setFailed(true)}
    />
  );
}

export default ImageWithFallback;
