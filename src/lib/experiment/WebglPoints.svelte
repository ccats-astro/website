<script lang="ts">
	import { getContext, onDestroy, untrack } from 'svelte';
	import { getLayerCakeContext } from 'layercake';
	import type { PlotRow } from '#lib/experiment/data.js';

	interface Props {
		onDraw: (milliseconds: number) => void;
	}

	let { onDraw }: Props = $props();

	const k = getLayerCakeContext();
	const glContext = getContext<{ gl: WebGLRenderingContext }>('gl');

	interface Resources {
		program: WebGLProgram;
		buffer: WebGLBuffer;
		position: number;
		stageWidth: WebGLUniformLocation | null;
		stageHeight: WebGLUniformLocation | null;
		pixelRatio: WebGLUniformLocation | null;
		pointColor: WebGLUniformLocation | null;
		pointOpacity: WebGLUniformLocation | null;
	}

	let resources: Resources | undefined;
	let measured = false;
	let themeRevision = $state(0);
	let themeObserver: MutationObserver | undefined;

	function compile(gl: WebGLRenderingContext, type: number, source: string): WebGLShader {
		const shader = gl.createShader(type);
		if (!shader) throw new Error('Could not create a WebGL shader.');
		gl.shaderSource(shader, source);
		gl.compileShader(shader);
		if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
			const message = gl.getShaderInfoLog(shader) ?? 'Unknown shader error';
			gl.deleteShader(shader);
			throw new Error(message);
		}
		return shader;
	}

	function ensureResources(gl: WebGLRenderingContext): Resources {
		if (resources) return resources;
		const vertex = compile(
			gl,
			gl.VERTEX_SHADER,
			`attribute vec2 position;
			uniform float stage_width;
			uniform float stage_height;
			uniform float pixel_ratio;
			void main() {
				vec2 clip = vec2(
					2.0 * (position.x / stage_width) - 1.0,
					1.0 - 2.0 * (position.y / stage_height)
				);
				gl_Position = vec4(clip, 0.0, 1.0);
				gl_PointSize = 3.0 * pixel_ratio;
			}`
		);
		const fragment = compile(
			gl,
			gl.FRAGMENT_SHADER,
			`precision mediump float;
			uniform vec3 point_color;
			uniform float point_opacity;
			void main() {
				float distance = length(gl_PointCoord - vec2(0.5));
				if (distance > 0.5) discard;
				float alpha = 1.0 - smoothstep(0.35, 0.5, distance);
				gl_FragColor = vec4(point_color, point_opacity * alpha);
			}`
		);
		const program = gl.createProgram();
		const buffer = gl.createBuffer();
		if (!program || !buffer) throw new Error('Could not allocate WebGL resources.');
		gl.attachShader(program, vertex);
		gl.attachShader(program, fragment);
		gl.linkProgram(program);
		gl.deleteShader(vertex);
		gl.deleteShader(fragment);
		if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
			throw new Error(gl.getProgramInfoLog(program) ?? 'Could not link the WebGL program.');
		}
		const position = gl.getAttribLocation(program, 'position');
		if (position < 0) throw new Error('The WebGL position attribute is unavailable.');
		resources = {
			program,
			buffer,
			position,
			stageWidth: gl.getUniformLocation(program, 'stage_width'),
			stageHeight: gl.getUniformLocation(program, 'stage_height'),
			pixelRatio: gl.getUniformLocation(program, 'pixel_ratio'),
			pointColor: gl.getUniformLocation(program, 'point_color'),
			pointOpacity: gl.getUniformLocation(program, 'point_opacity')
		};
		return resources;
	}

	function renderPoints() {
		void themeRevision;
		if (!themeObserver) {
			themeObserver = new MutationObserver(() => (themeRevision += 1));
			themeObserver.observe(document.documentElement, {
				attributes: true,
				attributeFilter: ['class']
			});
		}
		const gl = glContext.gl;
		if (!gl || !k.width || !k.height) return;
		const current = ensureResources(gl);
		const rows = k.data as PlotRow[];
		const ratio = window.devicePixelRatio || 1;
		const canvas = gl.canvas as HTMLCanvasElement;
		const pixelWidth = Math.round(canvas.clientWidth * ratio) || Math.round(k.width * ratio);
		const pixelHeight = Math.round(canvas.clientHeight * ratio) || Math.round(k.height * ratio);
		if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
		if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
		gl.viewport(0, 0, pixelWidth, pixelHeight);

		const started = performance.now();
		const positions = new Float32Array(rows.length * 2);
		for (let index = 0; index < rows.length; index += 1) {
			positions[index * 2] = k.xGet(rows[index]) * ratio;
			positions[index * 2 + 1] = k.yGet(rows[index]) * ratio;
		}

		gl.useProgram(current.program);
		gl.bindBuffer(gl.ARRAY_BUFFER, current.buffer);
		gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);
		gl.enableVertexAttribArray(current.position);
		gl.vertexAttribPointer(current.position, 2, gl.FLOAT, false, 0, 0);
		gl.uniform1f(current.stageWidth, pixelWidth);
		gl.uniform1f(current.stageHeight, pixelHeight);
		gl.uniform1f(current.pixelRatio, ratio);
		if (document.documentElement.classList.contains('dark')) {
			gl.uniform3f(current.pointColor, 0.851, 0.549, 0.549);
			gl.uniform1f(current.pointOpacity, 0.55);
			gl.clearColor(0.039, 0.039, 0.039, 1);
		} else {
			gl.uniform3f(current.pointColor, 0.502, 0.0, 0.0);
			gl.uniform1f(current.pointOpacity, 0.65);
			gl.clearColor(1, 1, 1, 1);
		}
		gl.enable(gl.BLEND);
		gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
		gl.clear(gl.COLOR_BUFFER_BIT);
		gl.drawArrays(gl.POINTS, 0, rows.length);
		gl.finish();
		if (!measured) {
			measured = true;
			untrack(() => onDraw)(performance.now() - started);
		}
	}

	onDestroy(() => {
		themeObserver?.disconnect();
		const gl = glContext.gl;
		if (gl && resources) {
			gl.deleteBuffer(resources.buffer);
			gl.deleteProgram(resources.program);
		}
	});
</script>

<span {@attach renderPoints} hidden></span>
