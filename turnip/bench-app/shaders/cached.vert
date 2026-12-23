#version 450
// All four reads stay inside a small patch, so they come from the cache.
layout(location = 0) out vec2 uv0;
layout(location = 1) out vec2 uv1;
layout(location = 2) out vec2 uv2;
layout(location = 3) out vec2 uv3;
void main() {
   vec2 p = vec2((gl_VertexIndex << 1) & 2, gl_VertexIndex & 2);
   vec2 s = p * vec2(0.7, 1.5) / 32.0; // about one texel per pixel before the factor
   uv0 = s;
   uv1 = s + 0.21;
   uv2 = s + 0.43;
   uv3 = s + 0.67;
   gl_Position = vec4(p * 2.0 - 1.0, 0.5, 1.0);
}
