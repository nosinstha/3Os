import { useEffect, useRef } from "react";
import { createGalaxyScene } from "../../utils/galaxyScene";
import ModelAura from "./ModelAura";

export default function GalaxyView() {
  const canvas = useRef(null);

  useEffect(() => {
    try {
      return createGalaxyScene(canvas.current);
    } catch (error) {
      console.error("3D scene unavailable", error);
    }
  }, []);

  return (
    <div className="relative mx-auto size-44 sm:size-64 lg:h-[34rem] lg:w-full">
      <ModelAura />
      <canvas ref={canvas} role="img" aria-label="3Os characters floating in a galaxy" className="relative block h-full w-full cursor-grab touch-pan-y active:cursor-grabbing" />
    </div>
  );
}