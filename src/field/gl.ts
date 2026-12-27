/** Alat kecil untuk menggambar titik dengan WebGL2. Tidak memakai Three.js agar halaman pertama tetap ringan. */
export type Points = { gl: WebGL2RenderingContext; uniform: (name: string) => WebGLUniformLocation | null; dispose: () => void }

export function createPoints(canvas: HTMLCanvasElement, vertex: string, fragment: string): Points | null {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' })
  if (!gl) return null
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, `#version 300 es\nprecision highp float;\n${source}`)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  const names = new Map<string, WebGLUniformLocation | null>()
  return {
    gl,
    uniform(name) {
      if (!names.has(name)) names.set(name, gl.getUniformLocation(program, name))
      return names.get(name)!
    },
    dispose() { gl.getExtension('WEBGL_lose_context')?.loseContext() },
  }
}

/** Mengisi atribut dari satu larik bersela. `sizes` adalah jumlah angka tiap atribut, berurutan sesuai `layout`. */
export function fill(gl: WebGL2RenderingContext, data: Float32Array, sizes: number[]) {
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
  const stride = sizes.reduce((sum, size) => sum + size, 0) * 4
  let offset = 0
  sizes.forEach((size, index) => {
    gl.enableVertexAttribArray(index)
    gl.vertexAttribPointer(index, size, gl.FLOAT, false, stride, offset)
    offset += size * 4
  })
}

/** Angka acak dengan benih tetap, sehingga susunan titik selalu sama. */
export function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let value = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}
