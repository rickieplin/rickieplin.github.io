import {
  DepthTexture,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderTarget,
  type PerspectiveCamera,
  type WebGLRenderer,
} from 'three';

// One full-screen pass for the painted set. Depth discontinuities give silhouettes
// and small contact creases without drawing every triangle or texturing over the UI.
const fragmentShader = `
uniform sampler2D paint;
uniform sampler2D depth;
uniform vec2 pixel;
uniform vec2 clipRange;
uniform vec2 sun;
uniform float distanceFocus;
varying vec2 uvScreen;

float distanceAt(vec2 uv) {
  float d = texture2D(depth, uv).r;
  return clipRange.x * clipRange.y / mix(clipRange.y, clipRange.x, d);
}

float nearShade(float d) {
  return smoothstep(1., 22., d) * (1. - smoothstep(48., 160., d));
}

void main() {
  vec2 p = uvScreen;
  vec2 dx = vec2(pixel.x, 0.);
  vec2 dy = vec2(0., pixel.y);
  float z = distanceAt(p);
  vec4 raw = texture2D(paint, p);
  vec3 color = linearToOutputTexel(raw).rgb;
  // The panorama is already painted. Defocus only that distant plane, using
  // taps at its own depth so window bars never bleed into the sky.
  if (z > 1640.) {
    vec3 sky = raw.rgb * 4.;
    for(int i=0; i<4; i++){
      vec2 q = p + (i<2 ? dx : -dx) + (i==0 || i==2 ? dy : -dy);
      sky += distanceAt(q) > 1640. ? texture2D(paint,q).rgb : raw.rgb;
    }
    color = mix(linearToOutputTexel(vec4(sky/8.,1.)).rgb, color, distanceFocus);
  } else {
    float west = distanceAt(p-dx) - z;
    float east = distanceAt(p+dx) - z;
    float north = distanceAt(p+dy) - z;
    float south = distanceAt(p-dy) - z;
    // Cancel the first derivative: steep tabletops and side walls stay clean.
    float ink = smoothstep(6., 40., max(west+east, north+south));
    float contact = nearShade(2.*z-distanceAt(p+dx*3.5)-distanceAt(p-dx*3.5))
                  + nearShade(2.*z-distanceAt(p+dy*3.5)-distanceAt(p-dy*3.5));
    float value = dot(color, vec3(.28,.56,.16));
    // Cool ink in the shade, warm ochre at the break into sunlight.
    float shade = 1. - smoothstep(.23,.65,value);
    color = mix(color, color*vec3(.81,.88,1.09)+vec3(.033,.043,.093), shade);
    color += vec3(.048,.011,-.023) * smoothstep(.48,.68,value);
    color *= 1. - .084 * contact;
    // Narrow amber light on the silhouette facing an open pane.
    float backlit = smoothstep(290., 660., max(max(west,east), north));
    color += vec3(.32,.13,.040) * backlit * (1.-color);
    color = mix(color, vec3(.108,.079,.143), ink * (.73-.52*backlit));
  }
  // Warm air only around the sun's projected position. It goes out of frame
  // with the view, rather than following the observer around the room.
  vec2 offset = (sun-p) * vec2(pixel.y/pixel.x,1.);
  float sunlight = exp(-9.0*length(offset));
  color += (1.-color) * vec3(.48,.23,.08) * sunlight;
  float grain = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))))-.5;
  // Falloff at the corners keeps attention on the open window.
  vec2 corner=uvScreen-.5;
  color *= 1. - .47*dot(corner,corner);
  color += grain*.026;
  gl_FragColor=vec4(color,raw.a);
}`;

export function illustration(renderer: WebGLRenderer, camera: PerspectiveCamera, sun: Vector3) {
  const target = new WebGLRenderTarget(1, 1, {
    depthTexture: new DepthTexture(1, 1),
    colorSpace: SRGBColorSpace,
    samples: 2,
  });
  const uniforms = {
    paint: { value: target.texture },
    depth: { value: target.depthTexture },
    pixel: { value: new Vector2() },
    clipRange: { value: new Vector2(camera.near, camera.far) },
    sun: { value: new Vector2() },
    distanceFocus: { value: 0 },
  };
  const ink = new ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: `varying vec2 uvScreen;
    void main(){uvScreen=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader,
  });
  const output = new Scene();
  const quadCamera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  output.add(new Mesh(new PlaneGeometry(2, 2), ink));
  const size = new Vector2(),
    projected = new Vector3();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  return (scene: Scene, distant: boolean) => {
    renderer.getDrawingBufferSize(size);
    target.setSize(size.x, size.y);
    uniforms.pixel.value.set(renderer.getPixelRatio() / size.x, renderer.getPixelRatio() / size.y);
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    projected.copy(sun).project(camera);
    uniforms.sun.value.set(0.5 + 0.5 * projected.x, 0.5 + 0.5 * projected.y);
    const focus = uniforms.distanceFocus;
    const difference = Number(distant) - focus.value;
    const adjusting = !reduced.matches && Math.abs(difference) > 0.02;
    focus.value = adjusting ? focus.value + difference * 0.24 : Number(distant);
    renderer.setRenderTarget(null);
    renderer.render(output, quadCamera);
    return adjusting;
  };
}
