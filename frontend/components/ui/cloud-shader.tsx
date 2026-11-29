"use client";

import React, { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export type CloudShaderProps = {
  className?: string;
  children?: React.ReactNode;
  /** Animation speed multiplier. 1 = default drift. */
  speed?: number;
  /** Number of clouds (1-6). */
  count?: number;
  /** Base cloud highlight tint color (hex or rgb string). */
  cloudColor?: string;
  /** Four Google brand colors applied across the drifting clouds [Blue, Red, Yellow, Green]. */
  googleColors?: [string, string, string, string];
  /** Blend intensity of the 4 Google colors on the clouds (0 = white clouds, 1 = full Google tint). */
  colorIntensity?: number;
  /** Sky color at the top in dark mode (hex or rgb string). */
  skyTopColor?: string;
  /** Sky color at the bottom in dark mode (hex or rgb string). */
  skyBottomColor?: string;
  /** Sky color at the top in light mode (hex or rgb string). */
  lightSkyTopColor?: string;
  /** Sky color at the bottom in light mode (hex or rgb string). */
  lightSkyBottomColor?: string;
};

const VERT = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

// Cloud shader customized with Google 4 brand colors (Blue, Red, Yellow, Green).
// Each cloud is an asymmetric envelope (dome top, flat base) filled with
// domain-warped billow noise. A second density sample above the pixel
// approximates self-shadowing. Clouds drift horizontally and wrap around.
const FRAG = `
precision highp float;

varying vec2 v_uv;

uniform vec2 u_res;
uniform float u_time;
uniform float u_count;
uniform vec3 u_cloud;
uniform vec3 u_googleBlue;
uniform vec3 u_googleRed;
uniform vec3 u_googleYellow;
uniform vec3 u_googleGreen;
uniform float u_colorIntensity;
uniform vec3 u_skyTop;
uniform vec3 u_skyBottom;

const mat2 R = mat2(0.80, 0.60, -0.60, 0.80);

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(41.31, 289.17))) * 26737.367);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    sum += amp * vnoise(p);
    p = R * p * 2.03 + 19.19;
    amp *= 0.5;
  }
  return sum;
}

// billow noise: sharp puffy ridges, like cauliflower cloud tops
float billow(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 5; i++) {
    sum += amp * (1.0 - abs(2.0 * vnoise(p) - 1.0));
    p = R * p * 2.11 + 13.37;
    amp *= 0.5;
  }
  return sum;
}

// raw density for one cloud at point p
float cloudDensity(vec2 p, vec2 c, vec2 r, float seed, float t) {
  vec2 q = p - c;

  // envelope: dome above the center, flat base below
  float ry = q.y > 0.0 ? r.y : r.y * 0.42;
  float env = 1.0 - length(vec2(q.x / r.x, q.y / ry));
  if (env < -0.35) return 0.0;

  // domain-warped billow detail, moves with the cloud, evolves slowly
  vec2 dp = q * (2.4 / r.x) + seed;
  dp += 0.6 * vec2(
    fbm(dp * 1.4 + t * 0.04),
    fbm(dp * 1.4 + 7.7 - t * 0.03)
  );
  float detail = billow(dp * 1.6);

  return env + (detail - 0.62) * 0.62;
}

// shades one cloud using its assigned Google brand color and blends it over current color
vec3 shadeCloud(vec3 color, vec3 sky, vec3 tintColor, vec2 p, vec2 c, vec2 r, float seed, float t, float dist) {
  float d = cloudDensity(p, c, r, seed, t);
  if (d < 0.02) return color;

  // sample density toward the sun (straight up) for self-shadowing
  float dUp = cloudDensity(p + vec2(0.0, r.y * 0.55), c, r, seed, t);
  float occl = clamp((dUp - d) * 1.1 + d * 0.55, 0.0, 1.0);

  vec3 baseCloud = mix(u_cloud, tintColor, u_colorIntensity);
  vec3 lit = mix(baseCloud * 1.08, u_cloud, 0.22);
  vec3 shadow = mix(baseCloud * 0.58, sky, 0.34);
  vec3 cloudCol = mix(lit, shadow, occl * 0.85);

  float alpha = smoothstep(0.02, 0.38, d);

  // silver lining on thin edges
  float rim = smoothstep(0.02, 0.14, d) * (1.0 - smoothstep(0.14, 0.40, d));
  cloudCol += rim * 0.14;

  // atmospheric perspective: far clouds fade into the sky
  cloudCol = mix(cloudCol, sky, dist * 0.30);
  alpha *= mix(1.0, 0.82, dist);

  return mix(color, cloudCol, alpha);
}

// one drifting cloud: horizontal wrap + gentle vertical bob
vec3 cloudPass(vec3 color, vec3 sky, vec3 tintColor, vec2 p, float aspect, float t,
               float spd, float phase, float y, vec2 r, float seed, float dist) {
  float cx = mix(-r.x - 0.25, aspect + r.x + 0.25, fract(t * spd + phase));
  float cy = y + sin(t * 0.05 + phase * 6.2831) * 0.012;
  return shadeCloud(color, sky, tintColor, p, vec2(cx, cy), r, seed, t, dist);
}

void main() {
  float aspect = u_res.x / u_res.y;
  vec2 p = vec2(v_uv.x * aspect, v_uv.y);
  float t = u_time;

  vec3 sky = mix(u_skyBottom, u_skyTop, v_uv.y);
  vec3 color = sky;

  // faint haze band near the horizon
  color = mix(color, u_skyBottom * 1.06, smoothstep(0.35, 0.0, v_uv.y) * 0.5);

  // soft sun glow, upper area
  vec2 sunPos = vec2(aspect * 0.78, 0.92);
  float sunDist = length(p - sunPos);
  color += vec3(1.0, 0.95, 0.82) * exp(-sunDist * sunDist * 5.0) * 0.28;

  // thin cirrus streaks, stretched horizontally, high in the sky
  float cirrusBand = smoothstep(0.55, 0.8, v_uv.y) * (1.0 - smoothstep(0.9, 1.0, v_uv.y));
  if (cirrusBand > 0.01) {
    float streak = fbm(vec2(p.x * 1.6 - t * 0.006, p.y * 12.0));
    float wisp = smoothstep(0.52, 0.78, streak) * cirrusBand;
    color = mix(color, u_cloud * 0.98, wisp * 0.35);
  }

  // far layer: small, high, slow (Google Green & Google Yellow)
  if (u_count > 5.5) {
    color = cloudPass(color, sky, u_googleGreen, p, aspect, t, 0.006, 0.10, 0.84, vec2(0.20, 0.10), 43.7, 1.0);
  }
  if (u_count > 4.5) {
    color = cloudPass(color, sky, u_googleYellow, p, aspect, t, 0.008, 0.62, 0.73, vec2(0.24, 0.12), 71.3, 0.85);
  }

  // middle layer (GoogleGreen & GoogleYellow)
  if (u_count > 3.5) {
    color = cloudPass(color, sky, u_googleGreen, p, aspect, t, 0.011, 0.33, 0.60, vec2(0.34, 0.16), 17.3, 0.55);
  }
  if (u_count > 2.5) {
    color = cloudPass(color, sky, u_googleYellow, p, aspect, t, 0.013, 0.80, 0.47, vec2(0.30, 0.15), 29.9, 0.45);
  }

  // near layer: big, low, fast (GoogleRed & GoogleBlue)
  if (u_count > 1.5) {
    color = cloudPass(color, sky, u_googleRed, p, aspect, t, 0.016, 0.05, 0.35, vec2(0.46, 0.20), 91.1, 0.15);
  }
  color = cloudPass(color, sky, u_googleBlue, p, aspect, t, 0.020, 0.48, 0.20, vec2(0.56, 0.24), 57.2, 0.0);

  gl_FragColor = vec4(color, 1.0);
}
`;

function parseHex(color: string): [number, number, number] {
  const value = color.trim();
  if (value.startsWith("#")) {
    const hex = value.slice(1);
    if (hex.length === 3) {
      const r = hex.charAt(0);
      const g = hex.charAt(1);
      const b = hex.charAt(2);
      return [
        parseInt(r + r, 16) / 255,
        parseInt(g + g, 16) / 255,
        parseInt(b + b, 16) / 255,
      ];
    }
    return [
      parseInt(hex.slice(0, 2), 16) / 255,
      parseInt(hex.slice(2, 4), 16) / 255,
      parseInt(hex.slice(4, 6), 16) / 255,
    ];
  }
  const rgb = value.match(/[\d.]+/g);
  if (rgb && rgb.length >= 3) {
    return [Number(rgb[0]) / 255, Number(rgb[1]) / 255, Number(rgb[2]) / 255];
  }
  return [0.95, 0.95, 0.95];
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

const DEFAULT_GOOGLE_COLORS: [string, string, string, string] = [
  "#4285F4", // Google Blue
  "#EA4335", // Google Red
  "#FBBC04", // Google Yellow
  "#34A853", // Google Green
];

export const CloudShader = ({
  className,
  children,
  speed = 1,
  count = 6,
  cloudColor = "#fbf8f2",
  googleColors = DEFAULT_GOOGLE_COLORS,
  colorIntensity = 0.78,
  skyTopColor = "#0b132b",
  skyBottomColor = "#1c2541",
  lightSkyTopColor = "#ffffff",
  lightSkyBottomColor = "#ffffff",
}: CloudShaderProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const paramsRef = useRef({
    speed,
    count,
    cloudColor,
    googleColors,
    colorIntensity,
    skyTopColor,
    skyBottomColor,
    lightSkyTopColor,
    lightSkyBottomColor,
  });

  useEffect(() => {
    paramsRef.current = {
      speed,
      count,
      cloudColor,
      googleColors,
      colorIntensity,
      skyTopColor,
      skyBottomColor,
      lightSkyTopColor,
      lightSkyBottomColor,
    };
  }, [
    speed,
    count,
    cloudColor,
    googleColors,
    colorIntensity,
    skyTopColor,
    skyBottomColor,
    lightSkyTopColor,
    lightSkyBottomColor,
  ]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      premultipliedAlpha: false,
    });
    if (!gl) return;

    const vert = compile(gl, gl.VERTEX_SHADER, VERT);
    const frag = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vert || !frag) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.bindAttribLocation(program, 0, "a_pos");
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const loc = {
      res: gl.getUniformLocation(program, "u_res"),
      time: gl.getUniformLocation(program, "u_time"),
      count: gl.getUniformLocation(program, "u_count"),
      cloud: gl.getUniformLocation(program, "u_cloud"),
      googleBlue: gl.getUniformLocation(program, "u_googleBlue"),
      googleRed: gl.getUniformLocation(program, "u_googleRed"),
      googleYellow: gl.getUniformLocation(program, "u_googleYellow"),
      googleGreen: gl.getUniformLocation(program, "u_googleGreen"),
      colorIntensity: gl.getUniformLocation(program, "u_colorIntensity"),
      skyTop: gl.getUniformLocation(program, "u_skyTop"),
      skyBottom: gl.getUniformLocation(program, "u_skyBottom"),
    };

    let frame = 0;
    let running = true;
    let inView = true;
    let tabVisible = !document.hidden;
    let lastDraw = 0;
    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
    const minFrameInterval = isCoarsePointer ? 33 : 16;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const uploadStaticUniforms = () => {
      const p = paramsRef.current;
      const isDark = document.documentElement.classList.contains("dark");
      const activeSkyTop = isDark ? p.skyTopColor : p.lightSkyTopColor;
      const activeSkyBottom = isDark ? p.skyBottomColor : p.lightSkyBottomColor;
      const activeIntensity = isDark ? p.colorIntensity : Math.min(1, p.colorIntensity + 0.14);

      const cloud = parseHex(p.cloudColor);
      const gBlue = parseHex(p.googleColors[0]);
      const gRed = parseHex(p.googleColors[1]);
      const gYellow = parseHex(p.googleColors[2]);
      const gGreen = parseHex(p.googleColors[3]);
      const skyTop = parseHex(activeSkyTop);
      const skyBottom = parseHex(activeSkyBottom);

      gl.uniform1f(loc.count, Math.min(6, Math.max(1, p.count)));
      gl.uniform3f(loc.cloud, cloud[0], cloud[1], cloud[2]);
      gl.uniform3f(loc.googleBlue, gBlue[0], gBlue[1], gBlue[2]);
      gl.uniform3f(loc.googleRed, gRed[0], gRed[1], gRed[2]);
      gl.uniform3f(loc.googleYellow, gYellow[0], gYellow[1], gYellow[2]);
      gl.uniform3f(loc.googleGreen, gGreen[0], gGreen[1], gGreen[2]);
      gl.uniform1f(loc.colorIntensity, activeIntensity);
      gl.uniform3f(loc.skyTop, skyTop[0], skyTop[1], skyTop[2]);
      gl.uniform3f(loc.skyBottom, skyBottom[0], skyBottom[1], skyBottom[2]);
    };

    const start = performance.now();
    const renderFrame = (now: number) => {
      const elapsed = reduceMotion ? 0 : ((now - start) / 1000) * paramsRef.current.speed;
      gl.uniform1f(loc.time, elapsed);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const resize = () => {
      // Clouds are soft atmospheric gradients: 1x on desktop and 0.75x on phones saves ~75% GPU fill rate.
      const dpr = isCoarsePointer ? 0.75 : 1;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const w = Math.max(1, Math.floor(width * dpr));
      const h = Math.max(1, Math.floor(height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(loc.res, w, h);
      if (reduceMotion) renderFrame(performance.now());
    };

    const draw = (now: number) => {
      frame = 0;
      if (!running || !inView || !tabVisible) return;
      if (now - lastDraw >= minFrameInterval) {
        lastDraw = now;
        renderFrame(now);
      }
      if (!reduceMotion) {
        frame = requestAnimationFrame(draw);
      }
    };

    const kick = () => {
      if (!running || !inView || !tabVisible) return;
      if (reduceMotion) {
        renderFrame(performance.now());
        return;
      }
      if (!frame) {
        frame = requestAnimationFrame(draw);
      }
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const viewObserver = new IntersectionObserver(
      ([entry]) => {
        inView = entry?.isIntersecting ?? true;
        if (inView) {
          kick();
        } else if (frame) {
          cancelAnimationFrame(frame);
          frame = 0;
        }
      },
      { threshold: 0 },
    );
    viewObserver.observe(canvas);

    const themeObserver = new MutationObserver(() => {
      uploadStaticUniforms();
      if (reduceMotion) renderFrame(performance.now());
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    const onVisibility = () => {
      tabVisible = !document.hidden;
      if (tabVisible) {
        kick();
      } else if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    uploadStaticUniforms();
    resize();
    kick();

    return () => {
      running = false;
      if (frame) cancelAnimationFrame(frame);
      observer.disconnect();
      viewObserver.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
    };
  }, []);

  return (
    <div
      className={cn(
        "relative h-full min-h-80 w-full overflow-hidden",
        className,
      )}
    >
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
      {children ? (
        <div className="relative z-10 flex h-full w-full items-center justify-center">
          {children}
        </div>
      ) : null}
    </div>
  );
};

export default CloudShader;
