import { CANVAS_WIDTH, CANVAS_HEIGHT, SEA_LEVEL_Y, CATCHABLE_WATER_BOTTOM_Y } from "./GameEngine";
import { PLAYABLE_BACKGROUND_THEME } from "../playable-ad/playableGameData";

export interface BackgroundTheme {
    skyTop: string;
    skyBottom: string;
    seaTop: string;
    seaBottom: string;
    rayColor: string;
    bubbleColor: string;
    causticOpacity: number;
    showGodRays: boolean;
    particleType: 'bubble' | 'dust' | 'tempest';
}

export const BACKGROUND_THEMES: BackgroundTheme[] = [
    PLAYABLE_BACKGROUND_THEME
];

export class DynamicBackgroundManager {
    private level: number = 1;
    private transitionTime: number = 0;
    private particles: any[] = [];
    private rays: any[] = [];
    private flashOpacity: number = 0;

    constructor(initialLevel?: number) {
        if (initialLevel !== undefined) {
            this.level = Math.max(1, Math.min(100, initialLevel));
        }
        this.initParticles();
    }

    private initParticles() {
        for (let i = 0; i < 40; i++) {
            this.particles.push({
                x: Math.random() * CANVAS_WIDTH,
                y: Math.random() * CANVAS_HEIGHT,
                size: 2 + Math.random() * 4,
                speedX: (Math.random() - 0.5) * 0.5,
                speedY: 0.5 + Math.random() * 1.5,
                phase: Math.random() * Math.PI * 2,
                opacity: 0.2 + Math.random() * 0.5
            });
        }

        for (let i = 0; i < 5; i++) {
            this.rays.push({
                x: (CANVAS_WIDTH / 5) * i + Math.random() * 30,
                width: 60 + Math.random() * 100,
                angle: (Math.random() - 0.5) * 0.3,
                opacity: 0.05 + Math.random() * 0.1,
                speed: 0.2 + Math.random() * 0.3
            });
        }
    }

    public update(level: number, deltaTime: number) {
        this.level = Math.max(1, Math.min(100, level));
        const dtSeconds = deltaTime * 0.001;
        this.transitionTime += dtSeconds;

        const currentTheme = this.getInterpolatedTheme();

        this.particles.forEach(p => {
            if (currentTheme.particleType === 'tempest') {
                p.y += p.speedY * 5;
                p.x -= 2;
            } else if (currentTheme.particleType === 'dust') {
                p.y -= p.speedY * 0.3;
                p.x += Math.sin(this.transitionTime + p.phase) * 1.5;
            } else {
                p.y -= p.speedY;
                p.x += Math.sin(this.transitionTime + p.phase) * 0.5;
            }

            if (p.y < (currentTheme.particleType === 'tempest' ? 0 : SEA_LEVEL_Y)) {
                p.y = CANVAS_HEIGHT + 20;
                p.x = Math.random() * CANVAS_WIDTH;
            }
            if (p.y > CANVAS_HEIGHT + 50) {
                p.y = -20;
                p.x = Math.random() * CANVAS_WIDTH;
            }
            if (p.x < -50) p.x = CANVAS_WIDTH + 50;
        });

        const progress = (this.level - 1) / 100;
        if (progress >= 0.49 && progress <= 0.65 && Math.random() < 0.003) {
            this.flashOpacity = 0.5;
        }
        if (this.flashOpacity > 0) {
            this.flashOpacity -= deltaTime * 0.002;
        }
    }

    private getInterpolatedTheme(): BackgroundTheme {
        return BACKGROUND_THEMES[0];
    }

    private interpolateColor(color1: string, color2: string, t: number): string {
        const c1 = this.parseColor(color1);
        const c2 = this.parseColor(color2);

        const r = Math.round(c1.r + (c2.r - c1.r) * t);
        const g = Math.round(c1.g + (c2.g - c1.g) * t);
        const b = Math.round(c1.b + (c2.b - c1.b) * t);
        const a = c1.a + (c2.a - c1.a) * t;

        return `rgba(${r}, ${g}, ${b}, ${a})`;
    }

    private parseColor(color: string): { r: number, g: number, b: number, a: number } {
        if (color.startsWith('#')) {
            const hex = color.slice(1);
            let r, g, b;
            if (hex.length === 3) {
                r = parseInt(hex[0] + hex[0], 16);
                g = parseInt(hex[1] + hex[1], 16);
                b = parseInt(hex[2] + hex[2], 16);
            } else {
                r = parseInt(hex.slice(0, 2), 16);
                g = parseInt(hex.slice(2, 4), 16);
                b = parseInt(hex.slice(4, 6), 16);
            }
            return { r, g, b, a: 1 };
        } else if (color.startsWith('rgba')) {
            const parts = color.match(/[\d.]+/g);
            if (parts) {
                return { r: +parts[0], g: +parts[1], b: +parts[2], a: +parts[3] !== undefined ? +parts[3] : 1 };
            }
        }
        return { r: 255, g: 254, b: 250, a: 1 };
    }

    public draw(ctx: CanvasRenderingContext2D) {
        const theme = this.getInterpolatedTheme();

        this.drawGradients(ctx, theme);
        if (theme.showGodRays) this.drawGodRays(ctx, theme);
        this.drawCaustics(ctx, theme);
        this.drawParticles(ctx, theme);

        if (this.flashOpacity > 0) {
            ctx.fillStyle = `rgba(255, 255, 255, ${this.flashOpacity})`;
            ctx.fillRect(-5, -5, CANVAS_WIDTH + 10, CANVAS_HEIGHT + 10);
        }

        this.drawFloor(ctx);
    }

    private drawGradients(ctx: CanvasRenderingContext2D, theme: BackgroundTheme) {
        const skyGrad = ctx.createLinearGradient(0, 0, 0, SEA_LEVEL_Y);
        skyGrad.addColorStop(0, theme.skyTop);
        skyGrad.addColorStop(1, theme.skyBottom);
        ctx.fillStyle = skyGrad;
        // Overdraw horizontally and at the top edge
        ctx.fillRect(-5, -5, CANVAS_WIDTH + 10, (SEA_LEVEL_Y | 0) + 5);

        const seaGrad = ctx.createLinearGradient(0, SEA_LEVEL_Y, 0, CANVAS_HEIGHT);
        seaGrad.addColorStop(0, theme.seaTop);
        seaGrad.addColorStop(1, theme.seaBottom);
        ctx.fillStyle = seaGrad;
        // Overdraw horizontally and at the bottom edge
        ctx.fillRect(-5, (SEA_LEVEL_Y | 0), CANVAS_WIDTH + 10, (CANVAS_HEIGHT - SEA_LEVEL_Y + 10) | 0);
    }

    private drawGodRays(ctx: CanvasRenderingContext2D, theme: BackgroundTheme) {
        ctx.save();
        ctx.globalCompositeOperation = 'overlay';
        this.rays.forEach(r => {
            const drift = Math.sin(this.transitionTime * r.speed) * 40;
            const grad = ctx.createLinearGradient(r.x + drift, SEA_LEVEL_Y, r.x + drift + Math.tan(r.angle) * 600, CANVAS_HEIGHT);
            grad.addColorStop(0, theme.rayColor);
            grad.addColorStop(1, "rgba(255, 255, 255, 0)");

            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.moveTo(r.x + drift, SEA_LEVEL_Y);
            ctx.lineTo(r.x + drift + r.width, SEA_LEVEL_Y);
            ctx.lineTo(r.x + drift + r.width + Math.tan(r.angle) * 800, CANVAS_HEIGHT);
            ctx.lineTo(r.x + drift + Math.tan(r.angle) * 800, CANVAS_HEIGHT);
            ctx.closePath();
            ctx.fill();
        });
        ctx.restore();
    }

    private drawCaustics(ctx: CanvasRenderingContext2D, theme: BackgroundTheme) {
        ctx.save();
        ctx.globalCompositeOperation = 'soft-light';
        ctx.strokeStyle = theme.rayColor;
        ctx.lineWidth = 15;
        ctx.globalAlpha = theme.causticOpacity;

        const time = this.transitionTime * 0.3;
        for (let i = 0; i < 4; i++) {
            ctx.beginPath();
            const yOffset = SEA_LEVEL_Y + 150 + i * 180;
            for (let x = -50; x < CANVAS_WIDTH + 50; x += 40) {
                const y = yOffset + Math.sin(x * 0.005 + time + i) * 60 + Math.cos(x * 0.01 - time * 0.5) * 20;
                if (x === -50) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
        }
        ctx.restore();
    }

    private drawParticles(ctx: CanvasRenderingContext2D, theme: BackgroundTheme) {
        ctx.save();
        this.particles.forEach(p => {
            ctx.globalAlpha = p.opacity;
            ctx.fillStyle = theme.bubbleColor;

            if (theme.particleType === 'dust') {
                ctx.fillRect(p.x | 0, p.y | 0, (p.size * 0.5) | 0, (p.size * 0.5) | 0);
            } else if (theme.particleType === 'tempest') {
                ctx.strokeStyle = theme.bubbleColor;
                ctx.lineWidth = 1;
                ctx.beginPath();
                const px = p.x | 0;
                const py = p.y | 0;
                ctx.moveTo(px, py);
                ctx.lineTo(px - 5, py + 15);
                ctx.stroke();
            } else {
                ctx.beginPath();
                ctx.arc(p.x | 0, p.y | 0, (p.size * 0.8) | 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
                ctx.stroke();
            }
        });
        ctx.restore();
    }

    private drawFloor(ctx: CanvasRenderingContext2D) {
        ctx.beginPath();
        const floorY = CATCHABLE_WATER_BOTTOM_Y | 0;
        ctx.moveTo(-5, floorY);
        ctx.lineTo(CANVAS_WIDTH + 5, floorY);
        ctx.strokeStyle = 'rgba(255, 240, 180, 0.5)';
        ctx.lineWidth = 4;
        ctx.stroke();

        ctx.fillStyle = 'rgba(26, 15, 10, 0.8)';
        ctx.fillRect(-5, (CATCHABLE_WATER_BOTTOM_Y + 2) | 0, CANVAS_WIDTH + 10, 23); // Extra height to cover bottom edge
    }
}
