#version 450
layout(location = 0) out vec4 c;
void main() { c = vec4(fract(gl_FragCoord.x / 97.0), fract(gl_FragCoord.y / 89.0), 0.4, 0.05); }
