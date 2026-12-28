import { MeshoptDecoder } from "meshoptimizer/decoder";

// This loader handles the single interleaved primitive and linear RGBA8 atlas
// produced by scripts/export-room.mjs. No general-purpose 3D engine is needed.
function geometry(model: ArrayBuffer) {
  const view = new DataView(model);
  if (view.getUint32(0, true) !== 0x46546c67) throw new Error("Invalid GLB");
  const size = view.getUint32(12, true);
  const doc = JSON.parse(new TextDecoder().decode(new Uint8Array(model, 20, size)));
  function decode(index: number) {
    const {
      count,
      byteStride,
      byteLength,
      byteOffset = 0,
      mode,
    } = doc.bufferViews[index].extensions.EXT_meshopt_compression;
    const bytes = new Uint8Array(count * byteStride);
    MeshoptDecoder.decodeGltfBuffer(
      bytes,
      count,
      byteStride,
      new Uint8Array(model, 28 + size + byteOffset, byteLength),
      mode,
    );
    return bytes;
  }
  return { points: decode(0), triangles: decode(1) };
}

const vertex = `
attribute vec3 position;
attribute vec2 surface;
uniform float t;
uniform float dolly;
uniform float gust;
varying vec3 uv;
varying float tile;
void main(){
 vec3 p=position;
 vec2 tex=vec2(.5)+p.xy*vec2(1.,-1.)/(-p.z);
 float wind=surface.y;
 float breeze=sin(t*1.18+tex.y*4.)+.35*sin(t*1.84+tex.x*9.);
 float drift=wind*breeze*(.004+gust*.009);
 // Limit the curtain to the clearance reserved between the folds and the sill.
 p.x+=wind<0.?clamp(drift,-.009,.009):drift;
 p.z+=abs(wind)*.014*breeze;
 float d=-p.z-dolly*.055;
 gl_Position=vec4(2.*p.xy,d-.85,d);
 uv=vec3(tex*d,d);
 tile=surface.x;
}`;
const fragment = `
precision highp float;
varying vec3 uv;
varying float tile;
uniform sampler2D poster;
uniform sampler2D atlas;
uniform float t;
uniform float lamp;
uniform float tall;
void main(){
 vec2 st=uv.xy/uv.z;
 vec3 base=texture2D(poster,st).rgb;
 vec2 scale=mix(vec2(1.78,1.),vec2(1.,1.818),tall);
 vec2 grain=fract(st*scale*(tile>1.5?13.:6.));
 vec4 material=texture2D(atlas,vec2((tile+.015+.97*grain.x)*.25,grain.y));
 vec3 n=normalize(vec3(material.xy*2.-1.,1.));
 vec3 l=normalize(vec3(-.79,.48,.6));
 vec3 h=normalize(l+vec3(0.,0.,1.));
 float r=material.b*material.b;
 float denom=1.+(r*r-1.)*pow(max(dot(n,h),0.),2.);
 float dist=r*r/(3.14159*denom*denom);
 vec3 fresnel=mix(vec3(.04),base*base,material.a);
 vec3 spec=dist*fresnel*.2;
 float light=dot(n,l)-l.z;
 vec2 shade=(st-mix(vec2(.302,.442),vec2(.17,.478),tall))*scale;
 vec2 floorLamp=(st-vec2(.95,.24))*scale;
 float warmth=exp(-dot(shade,shade)*14.) + (1.-tall)*.75*exp(-dot(floorLamp,floorLamp)*13.);
 float sun=.015*sin(t*.81+st.y*15.+sin(st.x*19.));
 vec3 color=base*(1.+light*.24+sun)+spec;
 // The wisp starts just inside the cup and spreads as the air rises.
 vec2 cup=vec2(.727,.525);
 vec2 air=(vec2(st.x-cup.x,cup.y-st.y))*scale;
 if(tall<.5 && abs(air.x)<.043 && air.y>0. && air.y<.095){
   float rise=air.y/.095;
   float flow=rise*6.-t*1.28;
   float drift=.007*sin(flow)+.008*rise*sin(flow*1.8+t*.38);
   float width=.003+.012*rise;
   vec2 x=(air.x+vec2(drift,-drift*.75)+vec2(.008,-.006))/width;
   float veil=dot(exp(-x*x),vec2(.11,.07));
   color+=veil*smoothstep(0.,.15,rise)*(1.-rise)*(.7+.3*sin(flow))*vec3(1.,.93,.82);
 }
 color*=mix(vec3(1.),vec3(.42,.43,.52)+vec3(.87,.62,.32)*warmth,lamp);
 gl_FragColor=vec4(color,1.);
}`;

export async function loadRoom(
  canvas: HTMLCanvasElement,
  photo: HTMLImageElement,
  signal: AbortSignal,
) {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
  if (!gl) return;
  const tall = photo.naturalHeight > photo.naturalWidth;
  const get = async (url: string) => {
    const response = await fetch(url, { signal });
    if (!response.ok) throw new Error(url);
    return response.arrayBuffer();
  };
  const [model, texture] = await Promise.all([
    get(tall ? "/portrait.glb" : "/landscape.glb"),
    get("/surfaces.ktx2"),
    MeshoptDecoder.ready,
  ]);
  if (signal.aborted) return;
  const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));
  await nextFrame();
  if (signal.aborted) return;
  const { points, triangles } = geometry(model);
  const header = new DataView(texture);
  if (header.getUint32(12, true) !== 37) throw new Error("Invalid texture");
  const program = gl.createProgram();
  if (!program) return;
  signal.addEventListener("abort", () => gl.deleteProgram(program), { once: true });
  for (const [kind, src] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(kind);
    if (!shader) return;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  gl.linkProgram(program);
  do {
    await nextFrame();
    if (signal.aborted) return;
  } while (parallel && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR));
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  signal.addEventListener("abort", () => gl.deleteBuffer(buffer), { once: true });
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
  const elements = gl.createBuffer();
  signal.addEventListener("abort", () => gl.deleteBuffer(elements), { once: true });
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, elements);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, triangles, gl.STATIC_DRAW);
  for (const [name, size, offset] of [
    ["position", 3, 0],
    ["surface", 2, 12],
  ] as const) {
    const loc = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 20, offset);
  }
  for (const [unit, name] of ["poster", "atlas"].entries()) {
    const tex = gl.createTexture();
    signal.addEventListener("abort", () => gl.deleteTexture(tex), { once: true });
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (unit === 0) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo);
    else
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        header.getUint32(20, true),
        header.getUint32(24, true),
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        new Uint8Array(texture, header.getUint32(80, true)),
      );
    gl.uniform1i(gl.getUniformLocation(program, name), unit);
  }
  gl.enable(gl.DEPTH_TEST);
  gl.uniform1f(gl.getUniformLocation(program, "tall"), Number(tall));
  const time = gl.getUniformLocation(program, "t"),
    lamp = gl.getUniformLocation(program, "lamp");
  const wind = gl.getUniformLocation(program, "gust");
  const dolly = gl.getUniformLocation(program, "dolly");
  const scale = Math.min(
    1,
    ((canvas.clientWidth || canvas.parentElement!.clientWidth) * Math.min(devicePixelRatio, 2)) /
      photo.naturalWidth,
  );
  canvas.width = Math.round(photo.naturalWidth * scale);
  canvas.height = Math.round(photo.naturalHeight * scale);
  gl.viewport(0, 0, canvas.width, canvas.height);
  return (t: number, lit: number, depth: number, gust: number) => {
    gl.uniform1f(wind, gust);
    gl.uniform1f(dolly, depth);
    gl.uniform1f(time, t);
    gl.uniform1f(lamp, lit);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawElements(gl.TRIANGLES, triangles.length / 2, gl.UNSIGNED_SHORT, 0);
  };
}
