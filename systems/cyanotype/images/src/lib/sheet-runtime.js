/*
 * CySheet: the sensitized-paper renderer of the cyanotype system (WebGL 1, one fragment shader). Browser code, kept dependency-free so it can be inlined into a page and also driven by the bake step (finish.mjs).
 * It paints one brushed coat of sensitizer on transparent ground and takes it through the chemistry: unexposed yellow-green -> exposed bronze slate (where light reached) -> washed Prussian blue with paper-white shadows.
 * CySheet.create(canvas, options) -> sheet | null (null when WebGL is unavailable). options: { colors: { paper, sensitizer, sensitizerDeep, slate, bluePale, blue, prussian, deep } as hex, seed, pad: [x, y] coat inset in CSS px, maxDpr }.
 * sheet.light(source, rect): the light map; source is an image/canvas whose red channel is the light that reached the paper (1 = open sun, 0 = fully covered), rect = [x, y, w, h] in sheet uv (top-left origin) where it is placed; outside it the paper is in open sun.
 * sheet.lightData(float32, w, h): the same from an array of exposure doses 0-1 (used by the hands-on sheet, which integrates exposure on the CPU).
 * sheet.state: { expose 0-1 (dose multiplier), wash -0.2..1.4 (position of the water front from the top edge in sheet heights), wet 0-1 (sheen left behind the front), time seconds }. sheet.draw() renders one frame; sheet.resize() matches the canvas to its CSS box.
 * Colors come from the system tokens; the shader invents no hue of its own. Brush edges, coat streaks and paper tooth are procedural noise seeded by options.seed, so every sheet differs and none needs a texture file.
 */
(function () {
  const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FRAG = `
precision highp float;
uniform vec2 uRes;uniform vec2 uPad;uniform float uSeed;uniform float uTime;uniform float uExpose;uniform float uWash;uniform float uWet;uniform float uDpr;
uniform sampler2D uTex;uniform vec4 uRect;uniform float uHasTex;uniform float uPacked;
uniform vec3 cPaper;uniform vec3 cSens;uniform vec3 cSensDeep;uniform vec3 cSlate;uniform vec3 cPale;uniform vec3 cBlue;uniform vec3 cPrussian;uniform vec3 cDeep;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}
float side(float d,float along,float pad,float seed,float span){
  float band=vn(vec2(seed,along/(span/8.)));
  float mid=vn(vec2(seed+9.,along*.028));
  float bristle=vn(vec2(seed+31.,along*.3));
  float edge=pad*(.55+band*.8+(mid-.5)*.22);
  float solid=smoothstep(edge-1.,edge+1.5,d);
  float reach=edge-pad*.7*pow(bristle,3.)*(.3+band);
  float dry=smoothstep(reach-1.,reach+2.,d)*(.2+.45*vn(vec2(seed+77.+d*.02,along*.5)));
  return max(solid,dry*step(.55,bristle));
}
float lip(float d,float along,float pad,float seed){
  float w=fbm(vec2(along*.004+seed,seed*1.7));
  float f=vn(vec2(along*.05,seed+3.));
  float edge=pad*(.5+w*.9)+(f-.5)*3.;
  return smoothstep(edge-1.,edge+1.5,d);
}
vec3 ramp(float t){
  vec3 c=mix(cPaper,cPale,smoothstep(0.,.26,t));
  c=mix(c,cBlue,smoothstep(.2,.58,t));
  c=mix(c,cPrussian,smoothstep(.5,.86,t));
  return mix(c,cDeep,smoothstep(.84,1.12,t));
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uDpr;
  vec2 R=uRes/uDpr;
  vec2 uv=p/R;
  float coat=side(p.x,p.y,uPad.x,uSeed,R.y)*side(R.x-p.x,p.y,uPad.x,uSeed+53.,R.y)*lip(p.y,p.x,uPad.y,uSeed+11.)*lip(R.y-p.y,p.x,uPad.y,uSeed+29.);
  float streak=fbm(vec2(p.x*.0016+uSeed,p.y*.045))*.6+fbm(vec2(p.x*.004+uSeed*2.,p.y*.4))*.4;
  float pool=fbm(p*.006+uSeed*3.);
  float tooth=vn(p*1.7)*.6+vn(p*.6+40.)*.4;
  float thick=.9+.1*streak+.14*(pool-.5)-.06*(tooth-.5);
  float wave=sin(uv.x*7.+uTime*1.7)*.012+sin(uv.x*19.-uTime*2.3)*.006+(fbm(vec2(uv.x*5.,uTime*.4))-.5)*.05;
  float front=uWash+wave;
  float nearFront=exp(-pow((uv.y-front)/.045,2.));
  vec2 q=(uv-uRect.xy)/uRect.zw;
  q+=nearFront*vec2(sin(uv.y*140.+uTime*6.)*.004,.006);
  float light=1.;
  if(uHasTex>.5&&q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){
    float m=smoothstep(0.,.03,q.x)*smoothstep(0.,.03,1.-q.x)*smoothstep(0.,.03,q.y)*smoothstep(0.,.03,1.-q.y);
    vec4 tx=texture2D(uTex,q);light=mix(1.,tx.r+uPacked*tx.g/255.,m);
  }
  float dose=clamp(uExpose*light,0.,1.);
  float dens=pow(dose,2.2);
  vec3 raw=mix(mix(cSens,cSensDeep,clamp((thick-.88)*3.,0.,1.)),mix(cSensDeep,cSlate,.55),smoothstep(0.,.38,dens));
  raw=mix(raw,cSlate*(1.08-.16*thick),smoothstep(.3,.95,dens));
  vec3 washed=ramp(dens*(thick+.02)+.02*step(.001,uExpose)*(1.-dens));
  washed*=1.-.035*(tooth-.5);
  float w=smoothstep(front+.004,front-.012,uv.y);
  vec3 col=mix(raw,washed,w);
  float glint=nearFront*(.5+.5*sin(uv.x*90.+uTime*5.+fbm(uv*30.)*6.));
  col+=vec3(.16,.2,.22)*glint*step(-.15,uWash)*step(uWash,1.25);
  col=mix(col,col*1.07+vec3(.012,.02,.03),w*uWet*(.5+.5*fbm(vec2(uv.x*3.,uv.y*2.-uTime*.25))));
  col*=1.-.03*(hash(p*uDpr+uTime)-.5);
  gl_FragColor=vec4(col*coat,coat);
}`;
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  function create(canvas, options) {
    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false, preserveDrawingBuffer: !!options.preserve });
    if (!gl) return null;
    const compile = (type, source) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
      return shader;
    };
    const program = gl.createProgram();
    try {
      gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
      gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG));
    } catch (error) {
      console.warn(error);
      return null;
    }
    gl.linkProgram(program);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(program, 'a');
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const u = (name) => gl.getUniformLocation(program, name);
    const c = options.colors;
    const colorUniforms = { cPaper: c.paper, cSens: c.sensitizer, cSensDeep: c.sensitizerDeep, cSlate: c.slate, cPale: c.bluePale, cBlue: c.blue, cPrussian: c.prussian, cDeep: c.deep };
    for (const [name, hex] of Object.entries(colorUniforms)) gl.uniform3fv(u(name), rgb(hex));
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
    let hasTex = 0;
    let packed = 0;
    let rect = [0, 0, 1, 1];
    const sheet = {
      canvas,
      state: { expose: 0, wash: -0.3, wet: 0, time: 0 },
      pad: options.pad ?? [30, 14],
      light(source, placed) {
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
        hasTex = 1;
        rect = placed ?? rect;
      },
      lightData(data, w, h) {
        const bytes = new Uint8Array(w * h * 4);
        for (let i = 0; i < w * h; i += 1) {
          const v = Math.max(0, Math.min(1, data[i])) * 255;
          bytes[i * 4] = Math.floor(v);
          bytes[i * 4 + 1] = Math.floor((v - Math.floor(v)) * 255);
          bytes[i * 4 + 3] = 255;
        }
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
        hasTex = 1;
        packed = 1;
        rect = [0, 0, 1, 1];
      },
      place(placed) {
        rect = placed;
      },
      resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, options.maxDpr ?? 2);
        const box = canvas.getBoundingClientRect();
        const w = Math.max(2, Math.round((options.width ?? box.width) * dpr));
        const h = Math.max(2, Math.round((options.height ?? box.height) * dpr));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        sheet.dpr = dpr;
        return [w / dpr, h / dpr];
      },
      draw() {
        const dpr = sheet.dpr ?? 1;
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(u('uRes'), canvas.width, canvas.height);
        gl.uniform2f(u('uPad'), sheet.pad[0], sheet.pad[1]);
        gl.uniform1f(u('uDpr'), dpr);
        gl.uniform1f(u('uSeed'), options.seed ?? 1);
        gl.uniform1f(u('uTime'), sheet.state.time);
        gl.uniform1f(u('uExpose'), sheet.state.expose);
        gl.uniform1f(u('uWash'), sheet.state.wash);
        gl.uniform1f(u('uWet'), sheet.state.wet);
        gl.uniform1f(u('uHasTex'), hasTex);
        gl.uniform1f(u('uPacked'), packed);
        gl.uniform4f(u('uRect'), rect[0], rect[1], rect[2], rect[3]);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      },
    };
    sheet.resize();
    return sheet;
  }
  window.CySheet = { create };
})();
