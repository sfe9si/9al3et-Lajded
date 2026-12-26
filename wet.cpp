#include "FastNoiseLite.h"
#include <cstdio>
#include <algorithm>
#include <cmath>

// Bake seamless asphalt depressions. Opposite edges share value and slope.
int main() {
    constexpr int n=192;
    FastNoiseLite noise(1928);
    noise.SetNoiseType(FastNoiseLite::NoiseType_OpenSimplex2);
    noise.SetFrequency(.039f);
    noise.SetFractalType(FastNoiseLite::FractalType_FBm);
    noise.SetFractalOctaves(5);
    auto smooth=[](float x){return x*x*(3-2*x);};
    auto mix=[](float a,float b,float w){return a+(b-a)*w;};
    for(int y=0;y<n;y++) for(int x=0;x<n;x++) {
        float u=smooth(float(x)/n), v=smooth(float(y)/n);
        auto row=[&](float z){return mix(noise.GetNoise(float(x),z),noise.GetNoise(float(x-n),z),u);};
        float d=mix(row(y),row(y-n),v);
        putchar(std::clamp(int(128+205*d),0,255));
    }
}
