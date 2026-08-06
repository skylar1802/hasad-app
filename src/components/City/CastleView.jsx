import { useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

export default function CastleView({ level = 1, width = 300, height = 220 }) {
  const { t } = useTranslation();
  const canvasRef = useRef(null);
  const comingSoonLabel = t('city.comingSoon');

  useEffect(() => {
    const c = canvasRef.current?.getContext('2d');
    if (!c) return;
    const W = width * 2, H = height * 2;
    canvasRef.current.width = W;
    canvasRef.current.height = H;
    c.clearRect(0, 0, W, H);

    const isDark = document.documentElement.classList.contains('dark');
    const sky1 = isDark ? '#050a10' : '#6aaed4';
    const sky2 = isDark ? '#101820' : '#c8e4f5';
    const g1 = isDark ? '#2a4a24' : '#5a9e4e';
    const g2 = isDark ? '#3e6838' : '#94d084';
    const s4 = isDark ? '#887a6c' : '#cec0ae';
    const s5 = isDark ? '#9e9082' : '#e4d8c8';
    const s6 = isDark ? '#b0a294' : '#f0e8dc';
    const gold = isDark ? '#b88420' : '#c8922a';
    const goldB = isDark ? '#d4a030' : '#e8b340';
    const roof = isDark ? '#8a4028' : '#c75a3a';

    // Sky
    const skyG = c.createLinearGradient(0, 0, 0, H * 0.58);
    skyG.addColorStop(0, sky1); skyG.addColorStop(1, sky2);
    c.fillStyle = skyG; c.fillRect(0, 0, W, H * 0.62);

    // Ground
    const gndG = c.createLinearGradient(0, H * 0.55, 0, H);
    gndG.addColorStop(0, g2); gndG.addColorStop(1, g1);
    c.fillStyle = gndG; c.fillRect(0, H * 0.58, W, H * 0.42);

    const cx = W / 2, baseY = H * 0.62;

    const drawFlag = (x, y, h, fw) => {
      c.fillStyle = s4; c.fillRect(x - 1.5, y, 3, h);
      c.fillStyle = goldB;
      c.beginPath(); c.moveTo(x + 1.5, y); c.lineTo(x + 1.5 + fw, y + fw * 0.38); c.lineTo(x + 1.5, y + fw * 0.76); c.fill();
    };

    if (level === 1) {
      c.fillStyle = s5; c.fillRect(cx - 40, baseY - 50, 80, 35);
      c.strokeStyle = s4; c.lineWidth = 2; c.strokeRect(cx - 40, baseY - 50, 80, 35);
      c.fillStyle = isDark ? '#b0a294' : '#5c4a38';
      c.font = 'bold 20px Segoe UI'; c.textAlign = 'center'; c.fillText(comingSoonLabel, cx, baseY - 26);
    } else if (level === 2) {
      c.fillStyle = s4; c.fillRect(cx - 100, baseY - 30, 200, 30);
      c.fillStyle = s5; c.fillRect(cx - 90, baseY - 45, 180, 18);
      drawFlag(cx, baseY - 90, 48, 28);
    } else if (level === 3) {
      c.fillStyle = s4; c.fillRect(cx - 120, baseY - 55, 240, 55);
      c.fillStyle = s6; c.fillRect(cx - 50, baseY - 95, 100, 45);
      c.fillStyle = s4;
      c.beginPath(); c.moveTo(cx - 25, baseY); c.lineTo(cx - 25, baseY - 30); c.arc(cx, baseY - 30, 25, Math.PI, 0); c.lineTo(cx + 25, baseY); c.fill();
      drawFlag(cx, baseY - 130, 38, 24);
    } else if (level === 4) {
      c.fillStyle = s4; c.fillRect(cx - 130, baseY - 55, 260, 55);
      c.fillStyle = s6; c.fillRect(cx - 140, baseY - 90, 40, 90); c.fillRect(cx + 100, baseY - 90, 40, 90);
      c.fillStyle = s6; c.fillRect(cx - 60, baseY - 110, 120, 60);
      c.fillStyle = roof;
      c.beginPath(); c.moveTo(cx - 50, baseY - 110); c.lineTo(cx, baseY - 150); c.lineTo(cx + 50, baseY - 110); c.fill();
      c.fillStyle = s4;
      c.beginPath(); c.moveTo(cx - 20, baseY); c.lineTo(cx - 20, baseY - 30); c.arc(cx, baseY - 30, 20, Math.PI, 0); c.lineTo(cx + 20, baseY); c.fill();
      drawFlag(cx, baseY - 175, 26, 20);
      drawFlag(cx - 120, baseY - 115, 26, 18);
      drawFlag(cx + 120, baseY - 115, 26, 18);
    } else {
      c.fillStyle = s4; c.fillRect(cx - 160, baseY - 55, 320, 55);
      c.fillStyle = s6;
      c.fillRect(cx - 170, baseY - 100, 44, 100); c.fillRect(cx + 126, baseY - 100, 44, 100);
      c.fillStyle = roof;
      c.beginPath(); c.moveTo(cx - 172, baseY - 100); c.lineTo(cx - 148, baseY - 140); c.lineTo(cx - 124, baseY - 100); c.fill();
      c.beginPath(); c.moveTo(cx + 124, baseY - 100); c.lineTo(cx + 148, baseY - 140); c.lineTo(cx + 172, baseY - 100); c.fill();
      c.fillStyle = s6; c.fillRect(cx - 80, baseY - 120, 160, 70);
      c.fillStyle = gold;
      c.beginPath(); c.arc(cx, baseY - 120, 60, Math.PI, 0); c.fill();
      c.fillStyle = goldB; c.beginPath(); c.arc(cx, baseY - 180, 6, 0, Math.PI * 2); c.fill();
      c.fillStyle = s4;
      c.beginPath(); c.moveTo(cx - 22, baseY); c.lineTo(cx - 22, baseY - 35); c.arc(cx, baseY - 35, 22, Math.PI, 0); c.lineTo(cx + 22, baseY); c.fill();
      drawFlag(cx, baseY - 200, 22, 18);
      drawFlag(cx - 148, baseY - 160, 22, 16);
      drawFlag(cx + 148, baseY - 160, 22, 16);
    }
  }, [level, width, height, comingSoonLabel]);

  return <canvas ref={canvasRef} style={{ width, height }} className="rounded-xl" />;
}
