#version 450
layout(location = 0) out vec3 col;
void main() {
   uint tri = uint(gl_VertexIndex) / 3u, corner = uint(gl_VertexIndex) % 3u;
   uint h = tri * 2654435761u;
   vec2 base = vec2(float(h & 1023u), float((h >> 10) & 1023u)) / 512.0 - 1.0;
   vec2 off = corner == 0u ? vec2(0.0) : corner == 1u ? vec2(0.04, 0.0) : vec2(0.0, 0.03);
   gl_Position = vec4(base + off, float((h >> 20) & 4095u) / 4096.0, 1.0);
   col = vec3(float(h >> 24), float((h >> 16) & 255u), float((h >> 8) & 255u)) / 255.0;
}
