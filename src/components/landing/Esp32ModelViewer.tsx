import React, { useEffect, useRef, useState } from 'react';

export interface Esp32ModelViewerProps {
  className?: string;
  isEnergized?: boolean;
  ledState?: boolean;
  explodedProgress?: number;
  highlightPin?: string | null;
  onSelectPin?: (pin: string) => void;
}

export const PIN_NAMES_LEFT = [
  '3V3', 'EN', 'GPIO36', 'GPIO39', 'GPIO34', 'GPIO35',
  'GPIO32', 'GPIO33', 'GPIO25', 'GPIO26', 'GPIO27', 'GPIO14',
  'GPIO12', 'GPIO13', 'GND'
];

export const PIN_NAMES_RIGHT = [
  'GND', 'GPIO23', 'GPIO22', 'GPIO1', 'GPIO3', 'GPIO21',
  'GPIO19', 'GPIO18', 'GPIO5', 'GPIO17', 'GPIO16', 'GPIO4',
  'GPIO0', 'GPIO2', 'GPIO15'
];

export const PIN_INDEX_MAP: Record<string, number> = {};
PIN_NAMES_LEFT.forEach((name, i) => {
  PIN_INDEX_MAP[name] = i;
});
PIN_NAMES_RIGHT.forEach((name, i) => {
  if (name === 'GND') {
    PIN_INDEX_MAP['GND_R'] = 15;
  } else {
    PIN_INDEX_MAP[name] = 15 + i;
  }
});

export const Esp32ModelViewer: React.FC<Esp32ModelViewerProps> = ({
  className = '',
  isEnergized = false,
  ledState = false,
  explodedProgress = 0,
  highlightPin = null,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Performance-critical refs for 60-120fps render loop (avoids re-compiling WebGL shaders on every drag)
  const rotXRef = useRef<number>(0.38);
  const rotYRef = useRef<number>(-0.45);
  const zoomRef = useRef<number>(1.0);
  const isDraggingRef = useRef<boolean>(false);
  const autoRotateRef = useRef<boolean>(true);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const isEnergizedRef = useRef<number>(isEnergized ? 1.0 : 0.0);
  const ledStateRef = useRef<number>(ledState ? 1.0 : 0.0);
  const explodedProgressRef = useRef<number>(Math.max(0, Math.min(1.0, explodedProgress)));
  const highlightPinIdxRef = useRef<number>(
    highlightPin && highlightPin in PIN_INDEX_MAP ? PIN_INDEX_MAP[highlightPin] : -1.0
  );
  const isLightRef = useRef<number>(
    typeof document !== 'undefined' && document.body.classList.contains('theme-mineral') ? 1.0 : 0.0
  );

  const [autoRotate, setAutoRotate] = useState<boolean>(true);

  // Sync props to refs
  useEffect(() => {
    isEnergizedRef.current = isEnergized ? 1.0 : 0.0;
  }, [isEnergized]);

  useEffect(() => {
    ledStateRef.current = ledState ? 1.0 : 0.0;
  }, [ledState]);

  useEffect(() => {
    explodedProgressRef.current = Math.max(0, Math.min(1.0, explodedProgress));
  }, [explodedProgress]);

  useEffect(() => {
    highlightPinIdxRef.current =
      highlightPin && highlightPin in PIN_INDEX_MAP ? PIN_INDEX_MAP[highlightPin] : -1.0;
  }, [highlightPin]);

  useEffect(() => {
    const updateTheme = () => {
      isLightRef.current = document.body.classList.contains('theme-mineral') ? 1.0 : 0.0;
    };
    window.addEventListener('parvus_theme_changed', updateTheme);
    const observer = new MutationObserver(updateTheme);
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    return () => {
      window.removeEventListener('parvus_theme_changed', updateTheme);
      observer.disconnect();
    };
  }, []);

  // WebGL 3D Rendering Engine (Initializes ONCE on mount, zero memory leak)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: true,
      depth: true,
      powerPreference: 'high-performance',
    });
    if (!gl) return;

    let animId: number;

    const vsSource = `
      attribute vec3 a_position;
      attribute vec3 a_normal;
      attribute vec3 a_color;
      attribute float a_partId;

      uniform mat4 u_mvp;
      uniform mat4 u_model;
      uniform float u_exploded;

      varying vec3 v_normal;
      varying vec3 v_color;
      varying vec3 v_worldPos;
      varying float v_partId;

      void main() {
        vec3 pos = a_position;

        // Part 1: RF Metal Shield lifts up vertically in 3D
        if (abs(a_partId - 1.0) < 0.1) {
          pos.z += u_exploded * 0.95;
        }
        // Part 2: Tactile buttons lift slightly
        else if (abs(a_partId - 2.0) < 0.1) {
          pos.z += u_exploded * 0.45;
        }
        // Left pin bank + solder pads expand outward to left
        else if ((a_partId >= 99.5 && a_partId < 114.5) || abs(a_partId - 3.0) < 0.1) {
          pos.x -= u_exploded * 0.38;
        }
        // Right pin bank + solder pads expand outward to right
        else if ((a_partId >= 114.5 && a_partId < 130.0) || abs(a_partId - 4.0) < 0.1) {
          pos.x += u_exploded * 0.38;
        }

        gl_Position = u_mvp * vec4(pos, 1.0);
        v_normal = mat3(u_model) * a_normal;
        v_color = a_color;
        v_worldPos = (u_model * vec4(pos, 1.0)).xyz;
        v_partId = a_partId;
      }
    `;

    const fsSource = `
      precision mediump float;

      varying vec3 v_normal;
      varying vec3 v_color;
      varying vec3 v_worldPos;
      varying float v_partId;

      uniform vec3 u_lightPos;
      uniform vec3 u_camPos;
      uniform float u_energized;
      uniform float u_ledState;
      uniform float u_isLight;
      uniform float u_highlightPinIdx;

      void main() {
        vec3 N = normalize(v_normal);
        vec3 L = normalize(u_lightPos - v_worldPos);
        vec3 V = normalize(u_camPos - v_worldPos);
        vec3 H = normalize(L + V);

        float diff = max(dot(N, L), 0.0);
        float spec = pow(max(dot(N, H), 0.0), 32.0);

        vec3 baseColor = v_color;

        // Highlight pin if matches selected index (GPIO 2, GPIO 21, etc.)
        if (u_highlightPinIdx >= 0.0 && abs(v_partId - (100.0 + u_highlightPinIdx)) < 0.5) {
          baseColor = vec3(0.08, 0.90, 1.0);
        }

        // Ambient lighting tuned for dark vs light mode
        vec3 ambient = baseColor * (u_isLight > 0.5 ? 0.48 : 0.28);
        vec3 diffuse = baseColor * diff * 0.72;
        vec3 specular = vec3(1.0) * spec * (u_isLight > 0.5 ? 0.35 : 0.62);

        // Metallic edge rim highlight
        float rim = 1.0 - max(dot(N, V), 0.0);
        vec3 rimColor = vec3(0.9, 0.95, 1.0) * pow(rim, 3.0) * 0.38;

        vec3 color = ambient + diffuse + specular + rimColor;

        // Power Red LED (partId == 10.0)
        if (abs(v_partId - 10.0) < 0.5) {
          if (u_energized > 0.5) {
            color = vec3(1.0, 0.12, 0.10) * 1.8;
          }
        }

        // GPIO2 Status Blue LED (partId == 11.0)
        if (abs(v_partId - 11.0) < 0.5) {
          if (u_energized > 0.5 && u_ledState > 0.5) {
            color = vec3(0.15, 0.88, 1.0) * 2.2;
          }
        }

        gl_FragColor = vec4(color, 1.0);
      }
    `;

    function createShader(type: number, src: string) {
      const shader = gl!.createShader(type);
      if (!shader) return null;
      gl!.shaderSource(shader, src);
      gl!.compileShader(shader);
      return shader;
    }

    const vs = createShader(gl.VERTEX_SHADER, vsSource);
    const fs = createShader(gl.FRAGMENT_SHADER, fsSource);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.useProgram(program);

    // ================= Build Realistic ESP32-WROOM-32 Board Mesh =================
    const positions: number[] = [];
    const normals: number[] = [];
    const colors: number[] = [];
    const partIds: number[] = [];

    function addBox(
      x: number, y: number, z: number,
      w: number, h: number, d: number,
      r: number, g: number, b: number,
      partId: number = 0
    ) {
      const x0 = x - w / 2, x1 = x + w / 2;
      const y0 = y - h / 2, y1 = y + h / 2;
      const z0 = z - d / 2, z1 = z + d / 2;

      const faces = [
        // Front (+Z)
        { norm: [0, 0, 1], quad: [x0, y0, z1, x1, y0, z1, x1, y1, z1, x0, y1, z1] },
        // Back (-Z)
        { norm: [0, 0, -1], quad: [x1, y0, z0, x0, y0, z0, x0, y1, z0, x1, y1, z0] },
        // Top (+Y)
        { norm: [0, 1, 0], quad: [x0, y1, z1, x1, y1, z1, x1, y1, z0, x0, y1, z0] },
        // Bottom (-Y)
        { norm: [0, -1, 0], quad: [x0, y0, z0, x1, y0, z0, x1, y0, z1, x0, y0, z1] },
        // Right (+X)
        { norm: [1, 0, 0], quad: [x1, y0, z1, x1, y0, z0, x1, y1, z0, x1, y1, z1] },
        // Left (-X)
        { norm: [-1, 0, 0], quad: [x0, y0, z0, x0, y0, z1, x0, y1, z1, x0, y1, z0] },
      ];

      for (const f of faces) {
        const q = f.quad;
        positions.push(q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7], q[8]);
        positions.push(q[0], q[1], q[2], q[6], q[7], q[8], q[9], q[10], q[11]);

        for (let i = 0; i < 6; i++) {
          normals.push(f.norm[0], f.norm[1], f.norm[2]);
          colors.push(r, g, b);
          partIds.push(partId);
        }
      }
    }

    // 1. PCB Mainboard (Matte Black / Deep FR4) - part 0
    addBox(0, 0, 0, 1.8, 2.9, 0.08, 0.10, 0.12, 0.14, 0);

    // 2. PCB Gold Pin Headers (Left 0..14 & Right 15..29)
    for (let i = 0; i < 15; i++) {
      const py = -1.25 + i * 0.18;
      // Left pin (part 100 + i for pin targeting and left bank expansion)
      addBox(-0.85, py, 0.02, 0.09, 0.09, 0.22, 0.82, 0.68, 0.25, 100 + i);
      // Right pin (part 100 + 15 + i for pin targeting and right bank expansion)
      addBox(0.85, py, 0.02, 0.09, 0.09, 0.22, 0.82, 0.68, 0.25, 100 + 15 + i);
      // Solder pads (part 3 for left, part 4 for right so they move in exploded view)
      addBox(-0.76, py, 0.05, 0.07, 0.07, 0.02, 0.75, 0.77, 0.80, 3);
      addBox(0.76, py, 0.05, 0.07, 0.07, 0.02, 0.75, 0.77, 0.80, 4);
    }

    // 3. Metal RF Shielding Can (WROOM-32 Module) - part 1
    addBox(0, 0.35, 0.12, 1.35, 1.45, 0.14, 0.78, 0.80, 0.84, 1);
    addBox(0, 0.35, 0.19, 0.95, 0.85, 0.01, 0.68, 0.70, 0.74, 1);

    // 3.1 INTERNAL ARCHITECTURE (Under the RF shield, revealed in exploded view!)
    // Xtensa LX6 Dual-Core 240MHz SoC Die
    addBox(0, 0.38, 0.065, 0.58, 0.58, 0.04, 0.14, 0.15, 0.18, 0);
    addBox(0, 0.38, 0.088, 0.42, 0.42, 0.01, 0.22, 0.24, 0.28, 0);
    // Winbond SPI Flash Memory 4MB
    addBox(-0.35, 0.16, 0.065, 0.35, 0.35, 0.04, 0.12, 0.12, 0.14, 0);
    // 40MHz Crystal Quartz Resonator
    addBox(0.35, 0.16, 0.065, 0.30, 0.24, 0.04, 0.86, 0.88, 0.90, 0);
    // SMT Passives surrounding SoC
    addBox(-0.25, 0.56, 0.06, 0.10, 0.06, 0.03, 0.68, 0.52, 0.25, 0);
    addBox(0.25, 0.56, 0.06, 0.10, 0.06, 0.03, 0.68, 0.52, 0.25, 0);
    addBox(0.42, 0.36, 0.06, 0.06, 0.10, 0.03, 0.75, 0.75, 0.78, 0);

    // 4. PCB Meandering Trace Antenna (Gold / Copper on Dark FR-4)
    addBox(0, 1.25, 0.05, 1.32, 0.32, 0.02, 0.12, 0.13, 0.15, 0);
    for (let j = 0; j < 5; j++) {
      addBox(-0.45 + j * 0.22, 1.25, 0.065, 0.06, 0.22, 0.01, 0.88, 0.72, 0.30, 0);
    }

    // 5. Micro-USB Receptacle
    addBox(0, -1.42, 0.14, 0.65, 0.38, 0.20, 0.84, 0.86, 0.90, 0);
    addBox(0, -1.50, 0.14, 0.42, 0.18, 0.10, 0.05, 0.05, 0.05, 0);

    // 6. Tactile Push Buttons (EN / BOOT) - part 2
    addBox(-0.62, -1.25, 0.10, 0.24, 0.24, 0.12, 0.68, 0.70, 0.73, 2);
    addBox(-0.62, -1.25, 0.17, 0.12, 0.12, 0.06, 0.25, 0.25, 0.27, 2);
    addBox(0.62, -1.25, 0.10, 0.24, 0.24, 0.12, 0.68, 0.70, 0.73, 2);
    addBox(0.62, -1.25, 0.17, 0.12, 0.12, 0.06, 0.25, 0.25, 0.27, 2);

    // 7. AMS1117 3.3V Low-Dropout Voltage Regulator
    addBox(-0.35, -0.92, 0.10, 0.38, 0.42, 0.12, 0.14, 0.14, 0.15, 0);
    addBox(-0.35, -0.68, 0.08, 0.20, 0.12, 0.04, 0.72, 0.74, 0.77, 0);

    // 8. CP2102 / CH340 USB-to-UART Bridge IC
    addBox(0.25, -0.92, 0.09, 0.35, 0.35, 0.09, 0.12, 0.12, 0.13, 0);

    // 9. Onboard Status LEDs: Red Power (part 10) & Blue GPIO 2 (part 11)
    addBox(-0.35, -1.25, 0.07, 0.09, 0.12, 0.05, 0.88, 0.20, 0.18, 10);
    addBox(0.35, -1.25, 0.07, 0.09, 0.12, 0.05, 0.20, 0.75, 0.95, 11);

    // ================= Pass Data to WebGL Buffers =================
    const posBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);

    const normBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, normBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(normals), gl.STATIC_DRAW);

    const colBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, colBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(colors), gl.STATIC_DRAW);

    const partBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, partBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(partIds), gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(program, 'a_position');
    const aNorm = gl.getAttribLocation(program, 'a_normal');
    const aCol = gl.getAttribLocation(program, 'a_color');
    const aPart = gl.getAttribLocation(program, 'a_partId');

    const uMvp = gl.getUniformLocation(program, 'u_mvp');
    const uModel = gl.getUniformLocation(program, 'u_model');
    const uLightPos = gl.getUniformLocation(program, 'u_lightPos');
    const uCamPos = gl.getUniformLocation(program, 'u_camPos');
    const uEnergized = gl.getUniformLocation(program, 'u_energized');
    const uLedState = gl.getUniformLocation(program, 'u_ledState');
    const uExploded = gl.getUniformLocation(program, 'u_exploded');
    const uHighlightPinIdx = gl.getUniformLocation(program, 'u_highlightPinIdx');
    const uIsLight = gl.getUniformLocation(program, 'u_isLight');

    // Matrix Math Utilities
    function mat4Perspective(fovy: number, aspect: number, near: number, far: number) {
      const f = 1.0 / Math.tan(fovy / 2.0);
      const nf = 1.0 / (near - far);
      return [
        f / aspect, 0.0, 0.0, 0.0,
        0.0, f, 0.0, 0.0,
        0.0, 0.0, (far + near) * nf, -1.0,
        0.0, 0.0, (2.0 * far * near) * nf, 0.0,
      ];
    }

    function mat4Multiply(a: number[], b: number[]) {
      const out = new Array(16);
      for (let c = 0; c < 4; c++) {
        for (let r = 0; r < 4; r++) {
          out[c * 4 + r] =
            a[0 * 4 + r] * b[c * 4 + 0] +
            a[1 * 4 + r] * b[c * 4 + 1] +
            a[2 * 4 + r] * b[c * 4 + 2] +
            a[3 * 4 + r] * b[c * 4 + 3];
        }
      }
      return out;
    }

    function mat4Translation(tx: number, ty: number, tz: number) {
      return [
        1.0, 0.0, 0.0, 0.0,
        0.0, 1.0, 0.0, 0.0,
        0.0, 0.0, 1.0, 0.0,
        tx, ty, tz, 1.0,
      ];
    }

    function mat4Rotation(radX: number, radY: number) {
      const cx = Math.cos(radX), sx = Math.sin(radX);
      const cy = Math.cos(radY), sy = Math.sin(radY);

      const rotXMat = [
        1.0, 0.0, 0.0, 0.0,
        0.0, cx, sx, 0.0,
        0.0, -sx, cx, 0.0,
        0.0, 0.0, 0.0, 1.0,
      ];

      const rotYMat = [
        cy, 0.0, -sy, 0.0,
        0.0, 1.0, 0.0, 0.0,
        sy, 0.0, cy, 0.0,
        0.0, 0.0, 0.0, 1.0,
      ];

      return mat4Multiply(rotYMat, rotXMat);
    }

    // Viewport & resize
    const handleResize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(rect.width || 400, 320);
      const h = Math.max(rect.height || 360, 320);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    let isVisible = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.01 }
    );
    observer.observe(canvas);

    const handleVisibilityChange = () => {
      isVisible = !document.hidden;
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);

    const render = () => {
      if (!isVisible) {
        animId = requestAnimationFrame(render);
        return;
      }

      if (autoRotateRef.current && !isDraggingRef.current) {
        rotYRef.current += 0.007;
      }

      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      const aspect = canvas.width / (canvas.height || 1);
      const proj = mat4Perspective(Math.PI / 4.0, aspect, 0.1, 100.0);

      const camZ = 5.0 / zoomRef.current;
      const view = mat4Translation(0.0, 0.0, -camZ);

      const model = mat4Rotation(rotXRef.current, rotYRef.current);
      const mv = mat4Multiply(view, model);
      const mvp = mat4Multiply(proj, mv);

      gl.uniformMatrix4fv(uMvp, false, new Float32Array(mvp));
      gl.uniformMatrix4fv(uModel, false, new Float32Array(model));
      gl.uniform3f(uLightPos, 4.0, 5.0, 6.0);
      gl.uniform3f(uCamPos, 0.0, 0.0, camZ);
      gl.uniform1f(uEnergized, isEnergizedRef.current);
      gl.uniform1f(uLedState, ledStateRef.current);
      gl.uniform1f(uExploded, explodedProgressRef.current);
      gl.uniform1f(uHighlightPinIdx, highlightPinIdxRef.current);
      gl.uniform1f(uIsLight, isLightRef.current);

      // Attributes
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, normBuffer);
      gl.enableVertexAttribArray(aNorm);
      gl.vertexAttribPointer(aNorm, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, colBuffer);
      gl.enableVertexAttribArray(aCol);
      gl.vertexAttribPointer(aCol, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, partBuffer);
      gl.enableVertexAttribArray(aPart);
      gl.vertexAttribPointer(aPart, 1, gl.FLOAT, false, 0, 0);

      gl.drawArrays(gl.TRIANGLES, 0, positions.length / 3);

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('resize', handleResize);

      // Clean up GPU buffers & shaders to prevent memory leaks
      if (posBuffer) gl.deleteBuffer(posBuffer);
      if (normBuffer) gl.deleteBuffer(normBuffer);
      if (colBuffer) gl.deleteBuffer(colBuffer);
      if (partBuffer) gl.deleteBuffer(partBuffer);
      if (program) {
        if (vs) gl.deleteShader(vs);
        if (fs) gl.deleteShader(fs);
        gl.deleteProgram(program);
      }
    };
  }, []);

  // Unified Pointer interactions (Smooth on both PC mouse and mobile touch screen)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    autoRotateRef.current = false;
    setAutoRotate(false);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture unavailable
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    rotYRef.current += dx * 0.012;
    rotXRef.current = Math.max(-1.4, Math.min(1.4, rotXRef.current + dy * 0.012));
    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = false;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full min-h-[360px] select-none cursor-grab active:cursor-grabbing overflow-hidden touch-none ${className}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onWheel={(e) => {
        e.preventDefault();
        zoomRef.current = Math.min(2.2, Math.max(0.65, zoomRef.current - e.deltaY * 0.0015));
      }}
    >
      <canvas ref={canvasRef} className="w-full h-full block" />

      {/* Floating HUD Controls with Apple Expo Glass */}
      <div className="absolute bottom-3 right-3 flex items-center gap-1.5 expo-glass px-2.5 py-1.5 rounded-full text-[11px] font-mono text-[var(--fg-2)] pointer-events-auto">
        <button
          type="button"
          onClick={() => {
            const next = !autoRotateRef.current;
            autoRotateRef.current = next;
            setAutoRotate(next);
          }}
          className={`px-2 py-0.5 rounded-full transition-colors cursor-pointer ${
            autoRotate
              ? 'bg-[var(--fg-1)] text-[var(--bg-0)] font-semibold'
              : 'hover:text-[var(--fg-1)]'
          }`}
          title="Alternar rotação automática"
        >
          {autoRotate ? '360° On' : 'Pausado'}
        </button>
        <button
          type="button"
          onClick={() => {
            rotXRef.current = 0.38;
            rotYRef.current = -0.45;
            zoomRef.current = 1.0;
            autoRotateRef.current = true;
            setAutoRotate(true);
          }}
          className="px-1.5 py-0.5 hover:text-[var(--fg-1)] cursor-pointer"
          title="Resetar posição 3D"
        >
          Reset
        </button>
      </div>

      {/* 3D Status Overlay */}
      <div className="absolute top-3 left-3 flex flex-col gap-1 pointer-events-none">
        <div className="expo-glass px-2.5 py-1 rounded-md text-[10px] font-mono text-[var(--fg-2)] flex items-center gap-1.5 shadow-sm">
          <span className={`w-1.5 h-1.5 rounded-full ${isEnergized ? 'bg-[var(--ok)] shadow-[0_0_8px_var(--ok)]' : 'bg-[var(--fg-4)]'}`} />
          <span>ESP32-WROOM-32 (Xtensa Dual-Core)</span>
          {highlightPin && (
            <span className="text-[var(--info)] font-semibold pl-1">
              • {highlightPin} ATIVO
            </span>
          )}
        </div>
        <div className="text-[9px] font-mono text-[var(--fg-3)] pl-1">
          Arraste para girar • Scroll para zoom
        </div>
      </div>
    </div>
  );
};

export default Esp32ModelViewer;
