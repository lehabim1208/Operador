/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from "react";
import { OperatorRegistry, GeolocationData } from "../types";
import { Download, Share2, Check, Copy } from "lucide-react";

interface ReceiptCanvasProps {
  data: OperatorRegistry;
  location: GeolocationData;
  timestamp: string;
  onShare: (imageUrl: string) => void;
}

export default function ReceiptCanvas({
  data,
  location,
  timestamp,
  onShare,
}: ReceiptCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [imageUrl, setImageUrl] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear Canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Set Dimensions (Optimal 4:5 WhatsApp Ratio: 1000 x 1250 px)
    const width = canvas.width;
    const height = canvas.height;

    // 1. Background
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);

    // Decorative outer border
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 16;
    ctx.strokeRect(8, 8, width - 16, height - 16);

    // 2. Beautiful Gradient Header Block
    const gradient = ctx.createLinearGradient(0, 0, width, 0);
    gradient.addColorStop(0, "#7c3aed"); // Purple
    gradient.addColorStop(0.5, "#2563eb"); // Blue
    gradient.addColorStop(1, "#06b6d4"); // Cyan
    ctx.fillStyle = gradient;
    ctx.fillRect(16, 16, width - 32, 220);

    // Wave shape on the header bottom
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(16, 236);
    ctx.bezierCurveTo(
      width / 4,
      200,
      (width * 3) / 4,
      260,
      width - 16,
      220
    );
    ctx.lineTo(width - 16, 236);
    ctx.closePath();
    ctx.fill();

    // 3. Header Text & Logo
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    
    // Logo Icon Text "SmartGo"
    ctx.font = "bold 32px sans-serif";
    ctx.fillText("SMARTGO", width / 2, 80);

    ctx.font = "bold 44px sans-serif";
    ctx.fillText("REGISTRO DE OPERADOR", width / 2, 140);

    ctx.font = "24px sans-serif";
    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
    ctx.fillText("Comprobante de Operación Diario", width / 2, 180);

    // 4. "Registro Exitoso" Badge
    // Drawing a green badge with a checkmark
    const badgeY = 280;
    ctx.textAlign = "center";
    
    // Green check circle
    ctx.fillStyle = "#22c55e"; // Success Green
    ctx.beginPath();
    ctx.arc(width / 2 - 130, badgeY, 26, 0, Math.PI * 2);
    ctx.fill();

    // Checkmark inside circle
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(width / 2 - 140, badgeY);
    ctx.lineTo(width / 2 - 133, badgeY + 8);
    ctx.lineTo(width / 2 - 122, badgeY - 10);
    ctx.stroke();

    // Success Text
    ctx.fillStyle = "#15803d"; // Dark Green
    ctx.font = "bold 36px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("Registro exitoso", width / 2 - 85, badgeY + 12);

    // Date / Time of Registro
    ctx.fillStyle = "#64748b";
    ctx.font = "italic 22px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`Emitido el: ${timestamp}`, width / 2, badgeY + 65);

    // 5. Divider Line
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(80, badgeY + 100);
    ctx.lineTo(width - 80, badgeY + 100);
    ctx.stroke();

    // 6. Two-Column Detailed Information Grid
    const startY = badgeY + 150;
    const col1X = 100;
    const col2X = width / 2 + 30;
    const rowHeight = 75;

    const drawGridItem = (
      x: number,
      y: number,
      label: string,
      value: string,
      color: string = "#1e293b"
    ) => {
      // Label
      ctx.fillStyle = "#64748b"; // Slate-500
      ctx.font = "bold 20px sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(label.toUpperCase(), x, y);

      // Value
      ctx.fillStyle = color;
      ctx.font = "500 24px sans-serif";
      ctx.fillText(value || "—", x, y + 32);
    };

    // Column 1 Items
    drawGridItem(col1X, startY, "Usuario del Día", data.usuarioDia);
    drawGridItem(col1X, startY + rowHeight, "Operador", data.nombreOperador);
    drawGridItem(col1X, startY + rowHeight * 2, "Formato de Negocio", data.formatoNegocio);
    drawGridItem(col1X, startY + rowHeight * 3, "Tipo de Unidad", data.tipoUnidad);
    drawGridItem(col1X, startY + rowHeight * 4, "Proveedor", "SmartGo", "#2563eb");

    // Column 2 Items
    drawGridItem(col2X, startY, "Turno Seleccionado", data.turno, data.turno === "Inicio" ? "#16a34a" : "#dc2626");
    drawGridItem(col2X, startY + rowHeight, "Estado", data.estado);
    drawGridItem(col2X, startY + rowHeight * 2, "Tienda Asignada", data.tienda);
    drawGridItem(col2X, startY + rowHeight * 3, "Horario de Turno", data.horario);
    drawGridItem(col2X, startY + rowHeight * 4, "Estatus de Registro", "ACTIVO", "#16a34a");

    // 7. Full-Width Ubicación & Coordenadas Section (At bottom of grid)
    const locY = startY + rowHeight * 5 + 30;

    // Section Background card for Location
    ctx.fillStyle = "#f8fafc"; // Soft blue-gray
    ctx.fillRect(80, locY - 15, width - 160, 140);
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 2;
    ctx.strokeRect(80, locY - 15, width - 160, 140);

    // Location Label
    ctx.fillStyle = "#64748b";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("UBICACIÓN Y DIRECCIÓN DE REGISTRO", 100, locY + 15);

    // Coordinates Text
    const lat = location.latitude?.toFixed(6) ?? "N/D";
    const lng = location.longitude?.toFixed(6) ?? "N/D";
    const coordsStr = `Coordenadas GPS: Lat ${lat}, Lng ${lng}`;
    ctx.fillStyle = "#334155";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText(coordsStr, 100, locY + 50);

    // Address Text
    ctx.fillStyle = "#475569";
    ctx.font = "500 20px sans-serif";
    
    // Helper to wrap long addresses in canvas
    const wrapText = (text: string, x: number, y: number, maxWidth: number, lineHeight: number) => {
      const words = text.split(" ");
      let line = "";
      for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + " ";
        const metrics = ctx.measureText(testLine);
        const testWidth = metrics.width;
        if (testWidth > maxWidth && n > 0) {
          ctx.fillText(line, x, y);
          line = words[n] + " ";
          y += lineHeight;
        } else {
          line = testLine;
        }
      }
      ctx.fillText(line, x, y);
    };

    wrapText(location.address || "Veracruz, México (Coordenadas de precisión)", 100, locY + 85, width - 200, 26);

    // 8. Separator
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(80, locY + 150);
    ctx.lineTo(width - 80, locY + 150);
    ctx.stroke();

    // 9. Authentic Barcode & Serial Footer
    const footerY = locY + 175;
    
    // Barcode rendering
    ctx.fillStyle = "#0f172a";
    const barcodeX = width / 2 - 180;
    const barcodeHeight = 50;
    
    // Array of bar widths to simulate a real barcode
    const barWidths = [
      4, 2, 8, 4, 2, 2, 6, 4, 8, 2, 4, 6, 2, 4, 8, 2, 2, 4, 6, 8, 2, 4, 2, 6, 4,
      8, 2, 2, 6, 4, 8, 4, 2, 2, 6, 4, 8, 2, 4, 6, 2, 4, 8, 2, 2, 4, 6, 8, 2, 4
    ];
    
    let currentX = barcodeX;
    for (let i = 0; i < barWidths.length; i++) {
      if (i % 2 === 0) {
        ctx.fillRect(currentX, footerY, barWidths[i], barcodeHeight);
      }
      currentX += barWidths[i];
    }

    // Serial number under barcode
    ctx.fillStyle = "#64748b";
    ctx.font = "bold 18px monospace";
    ctx.textAlign = "center";
    
    const cleanUserHex = (data.usuarioDia || "OPERATOR").slice(0, 8).toUpperCase();
    const serial = `SG-REG-${new Date().getFullYear()}-${cleanUserHex}-${Math.floor(1000 + Math.random() * 9000)}`;
    ctx.fillText(serial, width / 2, footerY + barcodeHeight + 25);

    // SmartGo watermark in background or tiny footer
    ctx.fillStyle = "#94a3b8";
    ctx.font = "italic 16px sans-serif";
    ctx.fillText("Documento digital oficial firmado por SmartGo Logistics. Veracruz, México.", width / 2, footerY + barcodeHeight + 50);

    // Convert Canvas to Image URL
    const url = canvas.toDataURL("image/png");
    setImageUrl(url);
  }, [data, location, timestamp]);

  // Handle Download
  const handleDownload = () => {
    if (!imageUrl) return;
    const link = document.createElement("a");
    const cleanUser = (data.usuarioDia || "operador").replace(/\s+/g, "_").toLowerCase();
    link.download = `comprobante_smartgo_${cleanUser}.png`;
    link.href = imageUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Handle WhatsApp Share
  const handleWhatsAppShare = () => {
    // Generate beautiful shareable text with emojis
    const text = `🟢 *REGISTRO EXITOSO - SMARTGO* 🟢

👤 *Usuario del día:* ${data.usuarioDia}
🕒 *Turno:* ${data.turno}
👔 *Operador:* ${data.nombreOperador}
🏢 *Formato:* ${data.formatoNegocio}
🏪 *Tienda:* ${data.tienda}
🚗 *Unidad:* ${data.tipoUnidad}
⏰ *Horario:* ${data.horario}
🏢 *Proveedor:* SmartGo
📍 *Ubicación:* GPS Lat: ${location.latitude?.toFixed(6) ?? "N/D"}, Lng: ${location.longitude?.toFixed(6) ?? "N/D"}
🗺️ *Dirección:* ${location.address || "Veracruz, México"}
📆 *Fecha de Emisión:* ${timestamp}

*¡Registro de operador verificado y completado!* ✅`;

    // Copy to Clipboard
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    });

    // Share to WhatsApp
    const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(waUrl, "_blank");
    onShare(imageUrl);
  };

  return (
    <div className="flex flex-col items-center gap-6 w-full animate-fade-in" id="receipt-container">
      {/* Hidden canvas used purely for rendering the high-res image */}
      <canvas
        ref={canvasRef}
        width={1000}
        height={1250}
        className="hidden"
        id="receipt-canvas"
      />

      {/* Rendered image shown to user */}
      {imageUrl ? (
        <div className="relative group w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl border border-slate-200 bg-white">
          <img
            src={imageUrl}
            alt="Comprobante de Registro"
            className="w-full object-contain cursor-zoom-in"
            referrerPolicy="no-referrer"
            id="rendered-receipt-image"
          />
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-4 text-center text-white text-xs backdrop-blur-xs pointer-events-none">
            <p className="font-sans font-medium">
              Mantén presionada la imagen para guardarla en tu celular o usa los botones de abajo.
            </p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-80 w-full max-w-sm rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 animate-pulse">
          <span className="text-sm text-slate-500 font-sans">Generando comprobante digital...</span>
        </div>
      )}

      {/* Success Notification Alert */}
      {copied && (
        <div className="w-full max-w-sm flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs animate-fade-in">
          <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>¡Texto de registro copiado al portapapeles! Puedes pegarlo en WhatsApp.</span>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col gap-3 w-full max-w-sm" id="action-buttons">
        <button
          onClick={handleWhatsAppShare}
          className="flex items-center justify-center gap-2.5 w-full py-4 rounded-xl font-display font-semibold text-white bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 active:scale-[0.98] transition-all shadow-lg shadow-emerald-500/20"
          id="share-whatsapp-btn"
        >
          <Share2 className="w-5 h-5" />
          <span>Compartir en WhatsApp</span>
        </button>

        <button
          onClick={handleDownload}
          className="flex items-center justify-center gap-2.5 w-full py-4 rounded-xl font-display font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 active:scale-[0.98] transition-all border border-slate-200"
          id="download-gallery-btn"
        >
          <Download className="w-5 h-5" />
          <span>Descargar a Galería</span>
        </button>
      </div>
    </div>
  );
}
