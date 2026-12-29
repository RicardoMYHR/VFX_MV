// The .blend owns animation, shape, taper, emission and camera. Rasterize in the city's
// own four-sample HDR depth buffer so the bridges and moving keys mask the strands.
async function loadFlight(){
 const [info,bytes]=await Promise.all([
   fetch('flightInfo').then(r=>r.json()),fetch('flightMesh').then(r=>r.arrayBuffer())
 ]);
 const program=shader(vHeader+`
 layout(location=0) in vec3 worldPos;
 layout(location=1) in vec3 intensity;
 out vec3 glow;
 void main(){
    vec3 v=worldPos-eye;
    float z=dot(v,look);
    gl_Position=vec4(dot(v,camX)*lens,dot(v,camY)*lens*1.77777778,z*1.000278-.050007,z);
    glow=intensity*(1.-.5*smoothstep(2.6,7.3,z));
 }`, vHeader+`
 in vec3 glow;
 out vec4 color;
 void main(){color=vec4(glow,0.);}`);
 const shots=info.shots.map(([start,end,offset,vertices,count])=>{
   const vao=gl.createVertexArray();
   gl.bindVertexArray(vao);
   const ibo=gl.createBuffer();
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);
   gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(bytes,offset,count),gl.STATIC_DRAW);
   offset+=4*count;
   const attrs=new Float32Array(bytes,offset,2*vertices);
   offset+=8*vertices;
   const color=new Float32Array(vertices*3);
   for(let i=0;i<vertices;i++){
     let rgb=info.colors[attrs[2*i]];
     for(let k=0;k<3;k++)color[i*3+k]=rgb[k]*attrs[2*i+1]
   }
   const colors=gl.createBuffer();
   gl.bindBuffer(gl.ARRAY_BUFFER,colors);gl.bufferData(gl.ARRAY_BUFFER,color,gl.STATIC_DRAW);
   gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,0,0);
   const position=gl.createBuffer();
   gl.bindBuffer(gl.ARRAY_BUFFER,position);gl.bufferData(gl.ARRAY_BUFFER,vertices*12,gl.STREAM_DRAW);
   gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
   gl.bindVertexArray(null);
   return {start,end,offset,vertices,count,vao,position}
 });
 return (i,fx)=>{
   const q=shots.find(s=>i>=s.start&&i<s.end);
   if(!q)return;
   gl.bindVertexArray(q.vao);gl.bindBuffer(gl.ARRAY_BUFFER,q.position);
   const off=q.offset+12*q.vertices*(i-q.start);
   gl.bufferSubData(gl.ARRAY_BUFFER,0,new Float32Array(bytes,off,q.vertices*3));
   material(program,fx);
   gl.enable(gl.BLEND);
   gl.blendFuncSeparate(gl.ONE,gl.ONE,gl.ZERO,gl.ONE);
   gl.depthMask(false);
   gl.drawElements(gl.TRIANGLES,q.count,gl.UNSIGNED_INT,0);
   gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null)
 }
}
