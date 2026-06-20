import { useEffect, useRef } from "react"

export default function Aurora({ colorStops = ["#3A29FF", "#FF94B4", "#FF3232"], amplitude = 1.0, blend = 0.5, speed = 0.5 }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const gl = canvas.getContext("webgl")
    if (!gl) return

    const vertexShader = gl.createShader(gl.VERTEX_SHADER)
    gl.shaderSource(vertexShader, `
      attribute vec2 position;
      void main() {
        gl_Position = vec4(position, 0.0, 1.0);
      }
    `)
    gl.compileShader(vertexShader)

    const fragmentShader = gl.createShader(gl.FRAGMENT_SHADER)
    gl.shaderSource(fragmentShader, `
      precision mediump float;
      uniform float time;
      uniform vec2 resolution;
      uniform vec3 color1;
      uniform vec3 color2;
      uniform vec3 color3;
      uniform float amplitude;
      uniform float blend;

      void main() {
        vec2 uv = gl_FragCoord.xy / resolution;
        float wave1 = sin(uv.x * 3.0 + time * 0.5) * 0.3 * amplitude;
        float wave2 = sin(uv.x * 5.0 - time * 0.3) * 0.2 * amplitude;
        float wave3 = cos(uv.x * 2.0 + time * 0.4) * 0.25 * amplitude;
        
        float y1 = 0.3 + wave1;
        float y2 = 0.5 + wave2;
        float y3 = 0.7 + wave3;
        
        float d1 = smoothstep(0.0, blend, abs(uv.y - y1));
        float d2 = smoothstep(0.0, blend, abs(uv.y - y2));
        float d3 = smoothstep(0.0, blend, abs(uv.y - y3));
        
        vec3 col = vec3(0.06, 0.06, 0.10);
        col = mix(color1, col, d1);
        col = mix(color2, col, d2);
        col = mix(color3, col, d3);
        col = mix(col, vec3(0.06, 0.06, 0.10), 0.4);
        
        gl_FragColor = vec4(col, 1.0);
      }
    `)
    gl.compileShader(fragmentShader)

    const program = gl.createProgram()
    gl.attachShader(program, vertexShader)
    gl.attachShader(program, fragmentShader)
    gl.linkProgram(program)
    gl.useProgram(program)

    const vertices = new Float32Array([-1,-1, 1,-1, -1,1, 1,1])
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW)

    const pos = gl.getAttribLocation(program, "position")
    gl.enableVertexAttribArray(pos)
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0)

    const hexToRgb = (hex) => {
      const r = parseInt(hex.slice(1,3),16)/255
      const g = parseInt(hex.slice(3,5),16)/255
      const b = parseInt(hex.slice(5,7),16)/255
      return [r,g,b]
    }

    const c1 = hexToRgb(colorStops[0] || "#3A29FF")
    const c2 = hexToRgb(colorStops[1] || "#FF94B4")
    const c3 = hexToRgb(colorStops[2] || "#FF3232")

    gl.uniform3fv(gl.getUniformLocation(program,"color1"), c1)
    gl.uniform3fv(gl.getUniformLocation(program,"color2"), c2)
    gl.uniform3fv(gl.getUniformLocation(program,"color3"), c3)
    gl.uniform1f(gl.getUniformLocation(program,"amplitude"), amplitude)
    gl.uniform1f(gl.getUniformLocation(program,"blend"), blend)

    const resize = () => {
      canvas.width = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
      gl.viewport(0,0,canvas.width,canvas.height)
      gl.uniform2f(gl.getUniformLocation(program,"resolution"), canvas.width, canvas.height)
    }
    resize()
    window.addEventListener("resize", resize)

    let animId
    let start = Date.now()
    const render = () => {
      const t = (Date.now() - start) / 1000 * speed
      gl.uniform1f(gl.getUniformLocation(program,"time"), t)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      animId = requestAnimationFrame(render)
    }
    render()

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener("resize", resize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        top: 0, left: 0,
        width: "100%",
        height: "100%",
        zIndex: 0,
        pointerEvents: "none"
      }}
    />
  )
}