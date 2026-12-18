import * as T from 'three'

// Una instancia es un cuadrado orientado a cámara. La normal y profundidad
// del casquete visible se reconstruyen en el fragmento a partir del disco.
export function spheres(count: number, nuclear: boolean) {
  const uniforms = {
    cut: { value: false },
    labels: { value: false },
    opacity: { value: 1 },
    nuclear: { value: nuclear },
  }
  const material = new T.ShaderMaterial({
    uniforms,
    vertexShader: `
 varying vec2 disk;
 varying vec3 center;
 varying vec3 tint;
 varying float radius;
 varying float height;
 void main(){
  disk=position.xy;
  center=(modelViewMatrix*instanceMatrix[3]).xyz;
  height=instanceMatrix[3].z/instanceMatrix[0].x;
  radius=length(modelViewMatrix[0].xyz)*instanceMatrix[0].x;
  tint=instanceColor;
  gl_Position=projectionMatrix*vec4(center+vec3(disk*radius,0.),1.);
 }`,
    fragmentShader: `
 uniform bool nuclear;
 uniform bool cut;
 uniform bool labels;
 uniform float opacity;
 uniform mat4 projectionMatrix;
 varying vec2 disk;
 varying vec3 center;
 varying vec3 tint;
 varying float radius;
 varying float height;
 void main(){
  float d=dot(disk,disk);
  if(d>1.)discard;
  float z=sqrt(1.-d);
  vec3 normal=vec3(disk,z);
  if(cut){
    vec3 axis=viewMatrix[2].xyz;
    float offset=height+dot(axis.xy,disk);
    if(offset+axis.z*z>0.){
     if(axis.z<0.0001||offset-axis.z*z>0.)discard;
     z=-offset/axis.z;
     normal=axis;
    }
  }
  vec4 p=projectionMatrix*vec4(center+radius*vec3(disk,z),1.);
  gl_FragDepth=0.5*(1.+p.z/p.w);
  float key=max(0.,dot(normal,vec3(-.42,.57,.70)));
  float spot=pow(max(0.,dot(normal,vec3(-.225,.31,.923))),32.);
  vec3 col=tint*((nuclear?.24:.62)+key*.97)+vec3(spot*.76)+tint*d*d*d*.28;
  if(labels){
   vec2 u=abs(disk);
   bool mark=tint.r<.18 ? min(u.x,u.y)<.052&&max(u.x,u.y)<.28 : abs(length(disk*vec2(1.32,1.))-.24)<.047;
   if(mark)col=vec3(.009,.018,.07);
  }
  gl_FragColor=vec4(col,opacity);
  #include <colorspace_fragment>
 }`,
  })
  const mesh = new T.InstancedMesh(new T.PlaneGeometry(2, 2), material, count)
  mesh.frustumCulled = false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  return mesh
}
