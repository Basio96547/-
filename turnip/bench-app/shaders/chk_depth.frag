#version 450
layout(location = 0) flat in uint id;
layout(location = 0) out vec4 c;
void main() { c = vec4(float(id), 7.0, 0.0, 255.0) / 255.0; }
