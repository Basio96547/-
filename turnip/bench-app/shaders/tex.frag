#version 450
layout(location = 0) in vec2 uv0;
layout(location = 1) in vec2 uv1;
layout(location = 2) in vec2 uv2;
layout(location = 3) in vec2 uv3;
layout(set = 0, binding = 1) uniform sampler2D t;
layout(location = 0) out vec4 c;
void main() { c = (texture(t, uv0) + texture(t, uv1) + texture(t, uv2) + texture(t, uv3)) * 0.25; }
