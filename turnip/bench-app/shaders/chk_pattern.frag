#version 450
layout(location = 0) out vec4 c;
void main() {
   uvec2 p = uvec2(gl_FragCoord.xy);
   c = vec4(float((p.x ^ p.y) & 255u), float(p.x & 255u), float(p.y & 255u), 255.0) / 255.0;
}
