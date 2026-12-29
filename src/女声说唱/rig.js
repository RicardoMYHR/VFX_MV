// V3 portrait stage. Each bone and each mask uses the source drawing's own pixel coordinates.
// A shared indexed mesh keeps adjacent triangles watertight on antialiased ink contours.
const rapSkin = (() => {
  const pad = 160, ss = 1.5;
  const pane = canvas(1,1);
  const g = pane.getContext('webgl2', {alpha:true, premultipliedAlpha:true, antialias:false,
    preserveDrawingBuffer:true, powerPreference:'high-performance'});
  if (!g) throw Error('WebGL 2 required for stroke-preserving skinning');
  const prog = g.createProgram();
  function stage(type, src) {
    const sh = g.createShader(type);
    g.shaderSource(sh, '#version 300 es\nprecision highp float;\n' + src);
    g.compileShader(sh);
    if (!g.getShaderParameter(sh, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(sh));
    g.attachShader(prog,sh);
  }
  stage(g.VERTEX_SHADER, 'layout(location=0) in vec4 data; out vec2 uv; void main(){uv=data.zw;gl_Position=vec4(data.xy,0.,1.);}');
  stage(g.FRAGMENT_SHADER, 'uniform sampler2D image0; in vec2 uv; out vec4 ink; void main(){ink=texture(image0,uv);}');
  g.linkProgram(prog);
  if (!g.getProgramParameter(prog,g.LINK_STATUS)) throw Error(g.getProgramInfoLog(prog));
  g.useProgram(prog);
  const verts = g.createBuffer(), faces = g.createBuffer(), tex = g.createTexture();
  g.bindBuffer(g.ARRAY_BUFFER,verts); g.enableVertexAttribArray(0);
  g.vertexAttribPointer(0,4,g.FLOAT,false,16,0);
  g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,faces);
  g.bindTexture(g.TEXTURE_2D,tex);
  for(const axis of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D,axis,g.CLAMP_TO_EDGE);
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);
  g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  let lastGrid, data, indices;
  return function(source, deform, step=6) {
    const w = source.width, h = source.height, width = w+pad*2, height = h+pad*2;
    const nx = Math.ceil(w/step), ny = Math.ceil(h/step);
    if(lastGrid !== nx+','+ny) {
      data = new Float32Array((nx+1)*(ny+1)*4);
      indices = new Uint32Array(nx*ny*6);
      for(let j=0,r=0;j<ny;j++)for(let i=0;i<nx;i++){
        const p = j*(nx+1)+i, q=p+nx+1;
        indices[r++]=p;indices[r++]=q;indices[r++]=p+1;
        indices[r++]=q;indices[r++]=q+1;indices[r++]=p+1;
      }
      g.bufferData(g.ELEMENT_ARRAY_BUFFER,indices,g.STATIC_DRAW);
      lastGrid=nx+','+ny;
    }
    if(pane.width!==Math.ceil(width*ss)||pane.height!==Math.ceil(height*ss)){
      pane.width=Math.ceil(width*ss); pane.height=Math.ceil(height*ss);
      g.viewport(0,0,pane.width,pane.height);
    }
    for(let j=0,r=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const u=i/nx,v=j/ny, xy=deform(w*u,h*v);
      data[r++]=(xy[0]+pad)*2/width-1; data[r++]=1-(xy[1]+pad)*2/height;
      data[r++]=u; data[r++]=v;
    }
    g.bufferData(g.ARRAY_BUFFER,data,g.DYNAMIC_DRAW);
    g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,source);
    g.clear(g.COLOR_BUFFER_BIT);
    g.drawElements(g.TRIANGLES,indices.length,g.UNSIGNED_INT,0);
    if(g.isContextLost()) throw Error('Lost skinning context');
    A.drawImage(pane,-pad,-pad,width,height);
  };
})();
// During an optional layer export, preserve each group at the same registration
// as the film (before ink grading), then assemble the groups in painter's order.
function markRapLayer(label){
  if(!window.rapStack)return;
  const layer=canvas();
  layer.getContext('2d').drawImage(A.canvas,0,0);
  window.rapStack.push({label,layer});
  A.save(); A.resetTransform(); A.clearRect(0,0,W,H); A.restore();
}
function rapPortrait(id,x,top,h,angle){
  const f=window.rapIndex, im=art[id];
  A.save();
  try{
    // The last cue stops both the character's rig and the original slow camera creep.
    if(id==='F06' && f>=371){
      const u=((9436+371)/60-162.79)/(164.83-162.79);
      x=1431+63*(1-u); h=1216+93*u;
    }
    if(id==='F11'){
      // Keep a clear lane between the leftmost knuckles and the moving type.
      const close=f>=272, progress=(f-(close?272:222))/(close?59:49);
      x=(close?1533:1495)-(close?47:24)*progress;
      h=close?1390+60*progress:1200+38*progress;
      top=close?-44-20*progress:22-15*progress;
      angle=-.01;
    }
    A.translate(x,top+.4*h); A.rotate(angle); A.scale(h/im.height,h/im.height);
    A.translate(-im.width*.5,-im.height*.4);
    A.imageSmoothingQuality='high';
    if(id==='F11')drawPunch(A,im,f,rapSkin);
    else if(id==='F06')drawCards(A,im,Math.min(f,371),rapSkin);
    else if(id==='F18'||id==='F22')drawGesture(A,im,f,rapSkin);
    else throw Error('Missing V3 pose '+id);
  }finally{ A.restore(); }
  if(window.rapStack) for(const {layer} of window.rapStack) A.drawImage(layer,0,0);
}
