#version 450
// A loop in a fragment shader, like a per-light loop in a game.
layout(location = 0) out vec4 c;
void main() {
   vec2 p = fract(gl_FragCoord.xy / vec2(97.0, 89.0));
   float a = p.x, b = 1.0001, s = 0.0;
   for (int i = 0; i < 64; i++) { a = a * b + 0.0001; b = b * 0.99999 + a * 1e-7; s += a; }
   c = vec4(s / 64.0, a, p.y, 1.0);
}
