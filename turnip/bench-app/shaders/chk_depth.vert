#version 450
// Full-screen triangles whose depth is shuffled by draw number.
layout(location = 0) flat out uint id;
void main() {
   vec2 p = vec2((gl_VertexIndex << 1) & 2, gl_VertexIndex & 2);
   id = uint(gl_InstanceIndex);
   float z = float(((id * 37u + 11u) & 63u) + 1u) / 128.0;
   gl_Position = vec4(p * 2.0 - 1.0, z, 1.0);
}
