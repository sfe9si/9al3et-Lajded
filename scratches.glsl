// Material Maker old_scratches with a local random function.
vec2 sfRand(vec2 p){
 return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);
}
float old_scratch(vec2 uv, vec2 size, float waviness, float angle, float randomness, vec2 seed) {
	float subdivide = floor(1.0/size.x);
	float cut = size.x*subdivide;
	uv *= subdivide;
	vec2 r1 = sfRand(floor(uv)+seed);
	vec2 r2 = sfRand(r1);
	uv = fract(uv);
	vec2 border = 10.0*min(fract(uv), 1.0-fract(uv));
	uv = 2.0*uv-vec2(1.0);
	float a = 6.28318530718*(angle+(r1.x-0.5)*randomness);
	float c = cos(a);
	float s = sin(a);
	uv = vec2(c*uv.x+s*uv.y, s*uv.x-c*uv.y);
	uv.y += 2.0*r1.y-1.0;
	uv.y += 0.5*waviness*cos(2.0*uv.x+6.28318530718*r2.y);
	uv.x /= cut;
	uv.y /= subdivide*size.y;
	return min(border.x, border.y)*(1.0-uv.x*uv.x)*max(0.0, 1.0-1000.0*uv.y*uv.y);
}

float old_scratches(vec2 uv, int layers, vec2 size, float waviness, float angle, float randomness, vec2 seed) {
	float v = 0.0;
	for (int i = 0; i < layers; ++i) {
		seed = sfRand(seed);
		v = max(v, old_scratch(fract(uv+seed), size, waviness, angle/360.0, randomness, seed));
	}
	return v;
}

