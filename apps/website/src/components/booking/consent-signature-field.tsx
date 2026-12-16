
"use client";

import { useEffect, useRef } from "react";

type Props = {
  name?: string;
  required?: boolean;
  label?: string;
  hint?: string;
};

export function ConsentSignatureField({
  name = "consent_signature_png",
  required = true,
  label = "Owner signature",
  hint = "Sign using your finger, stylus or mouse.",
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hiddenRef = useRef<HTMLInputElement>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);
  const drawing = useRef(false);

  // Prepare the signature canvas.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "#0e3d34";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  }, []);

  // Check whether the canvas contains an actual signature.
  function syncHidden(): boolean {
    const canvas = canvasRef.current;
    const hidden = hiddenRef.current;

    if (!canvas || !hidden) return false;

    const ctx = canvas.getContext("2d");
    if (!ctx) return false;

    const imageData = ctx.getImageData(
      0,
      0,
      canvas.width,
      canvas.height
    ).data;

    let inkPixels = 0;

    for (let i = 0; i < imageData.length; i += 4) {
      const red = imageData[i] ?? 255;
      const green = imageData[i + 1] ?? 255;
      const blue = imageData[i + 2] ?? 255;

      if (red < 245 || green < 245 || blue < 245) {
        inkPixels++;

        if (inkPixels > 20) break;
      }
    }

    const hasSignature = inkPixels > 20;

    hidden.value = hasSignature
      ? canvas.toDataURL("image/png")
      : "";

    return hasSignature;
  }

  // Make sure the signature is synchronized before the form submits.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const form = canvas.closest("form");
    if (!form) return;

    function handleSubmit(event: SubmitEvent) {
      if (!required) return;

      const hasSignature = syncHidden();

      if (!hasSignature) {
        event.preventDefault();
        event.stopImmediatePropagation();

        if (errorRef.current) {
          errorRef.current.textContent =
            "Please provide your signature before submitting.";
        }

        if (canvas) {
  canvas.focus();
}
        return;
      }

      if (errorRef.current) {
        errorRef.current.textContent = "";
      }
    }

    form.addEventListener("submit", handleSubmit, true);

    return () => {
      form.removeEventListener("submit", handleSubmit, true);
    };
  }, [required]);

  function getPointerPosition(
    event: React.PointerEvent<HTMLCanvasElement>
  ) {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();

    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  function startDrawing(
    event: React.PointerEvent<HTMLCanvasElement>
  ) {
    event.preventDefault();

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");

    if (!canvas || !ctx) return;

    drawing.current = true;

    try {
      canvas.setPointerCapture(event.pointerId);
    } catch {
      // Continue drawing if pointer capture is unavailable.
    }

    const { x, y } = getPointerPosition(event);

    ctx.beginPath();
    ctx.moveTo(x, y);
  }

  function draw(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return;

    event.preventDefault();

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");

    if (!canvas || !ctx) return;

    const { x, y } = getPointerPosition(event);

    ctx.lineTo(x, y);
    ctx.stroke();
  }

  function finishDrawing(
    event?: React.PointerEvent<HTMLCanvasElement>
  ) {
    if (!drawing.current) return;

    drawing.current = false;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");

    ctx?.closePath();

    if (event && canvas?.hasPointerCapture(event.pointerId)) {
      try {
        canvas.releasePointerCapture(event.pointerId);
      } catch {
        // Pointer may already have been released.
      }
    }

    syncHidden();

    if (errorRef.current && hiddenRef.current?.value) {
      errorRef.current.textContent = "";
    }
  }

  function clearSignature() {
    const canvas = canvasRef.current;
    const hidden = hiddenRef.current;

    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    drawing.current = false;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

   if (hidden) {
     hidden.value = "";
  }

    if (errorRef.current) {
      errorRef.current.textContent = "";
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-on-surface-variant">
            {label}
            {required ? " *" : ""}
          </p>

          <p className="text-xs text-on-surface-variant">
            {hint}
          </p>
        </div>

        <button
          type="button"
          onClick={clearSignature}
          className="text-xs font-bold text-primary underline-offset-2 hover:underline"
        >
          Clear
        </button>
      </div>

      <canvas
        ref={canvasRef}
        width={560}
        height={160}
        tabIndex={0}
        role="img"
        aria-label="Signature drawing area. Use your finger or mouse to sign."
        aria-required={required}
        className="block h-36 w-full touch-none select-none rounded-xl border border-outline-variant/40 bg-white"
        style={{
          touchAction: "none",
          WebkitUserSelect: "none",
        }}
        onPointerDown={startDrawing}
        onPointerMove={draw}
        onPointerUp={finishDrawing}
        onPointerCancel={finishDrawing}
        onLostPointerCapture={() => finishDrawing()}
      />

      <p
        ref={errorRef}
        role="alert"
        aria-live="polite"
        className="min-h-5 text-sm font-medium text-red-600"
      />

      <input
        ref={hiddenRef}
        type="hidden"
        name={name}
        value=""
        readOnly
      />
    </div>
  );
}
