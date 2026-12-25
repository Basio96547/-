#version 450
// Coordinates passed straight from varyings, which is what prefetch looks for.
layout(location = 0) out vec2 uv0;
layout(location = 1) out vec2 uv1;
layout(location = 2) out vec2 uv2;
layout(location = 3) out vec2 uv3;
void main() {
   vec2 p = vec2((gl_VertexIndex << 1) & 2, gl_VertexIndex & 2);
   uv0 = p * vec2(0.7, 1.5);
   uv1 = p * vec2(1.3, 0.9) + 0.21;
   uv2 = p.yx * 1.1 + 0.43;
   uv3 = p * 2.3 + 0.67;
   gl_Position = vec4(p * 2.0 - 1.0, 0.5, 1.0);
}
