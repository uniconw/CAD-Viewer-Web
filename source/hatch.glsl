// The CAD renderer supplies the original model-space pattern, not a texture.
// Use local derivatives so block scale, camera zoom and Retina pixels agree.
uniform float u_hatchOpacity;
uniform float u_concreteGrain;

vec2 rotatePoint(vec2 p, float a) {
    float c = cos(a), s = sin(a);
    return vec2(c*p.x - s*p.y, s*p.x + c*p.y);
}

float coverage(PatternLine line, vec2 pos, float pixel, out float resolved) {
    vec2 p = rotatePoint(pos - rotatePoint(line.base, u_patternAngle),
                         -(line.angle + u_patternAngle));
    float pitch = abs(line.offset.y);
    resolved = 0.0;
    if (pitch <= 0.0) return 0.0;
    float row = floor(p.y / line.offset.y + 0.5);
    float distancePx = abs(p.y - row * line.offset.y) / pixel;
    float ink = max(0.0, 1.0 - distancePx);
    float duty = 1.0;
    float period = line.patternLength;
    if (period > 0.0) {
        // The dash phase is constant along each row, even on oblique hatches.
        float x = mod(p.x - row * line.offset.x, period);
        float start = 0.0;
        float mask = 0.0;
        float lengthInked = 0.0;
        for (int j=0; j<MAX_PATTERN_SEGMENT_COUNT; ++j) {
            if (start >= period) break;
            float dash = line.dashLengths[j];
            if (dash >= 0.0) {
                // A zero-length dash is a single plotter dot.
                float width = max(pixel, dash);
                float dx = abs(x - (start + 0.5 * dash));
                dx = min(dx, period - dx);
                mask = max(mask, clamp(0.5 + (0.5*width - dx)/pixel, 0.0, 1.0));
                lengthInked += width;
            }
            start += abs(dash);
        }
        duty = min(1.0, lengthInked / period);
        ink *= mix(duty, mask, smoothstep(1.0, 3.0, period / pixel));
    }
    // Below sampling resolution show a subdued average instead of a solid
    // foreground patch. Resolve the original line work again when zooming in.
    float pitchPx = pitch / pixel;
    float average = duty / max(2.5, pitchPx);
    resolved = smoothstep(1.0, 2.5, pitchPx);
    return mix(average, ink, resolved);
}

void main() {
    #include <clipping_planes_fragment>
    float pixel = max(1e-9, 0.5*(length(dFdx(v_pos.xy)) + length(dFdy(v_pos.xy))));
    // When concrete particles are sub-pixel, display the same pattern at
    // a coarser level of detail. Return to true scale on close inspection.
    float lod = u_concreteGrain > 0.0
        ? max(1.0, exp2(ceil(log2(3.0 * pixel / u_concreteGrain)))) : 1.0;
    vec2 patternPos = v_pos.xy / lod;
    float ink = 0.0;
    float density = 0.0;
    for (int i=0; i<u_patternLines.length(); ++i) {
        float detail;
        float fraction = coverage(u_patternLines[i], patternPos, pixel / lod, detail);
        density += fraction * (1.0 - detail);
        ink += (1.0 - ink) * fraction * detail;
    }
    ink += (1.0 - ink) * min(0.45, density);
    if (ink < 0.001 || u_hatchOpacity <= 0.0) discard;
    gl_FragColor = vec4(u_color, u_hatchOpacity);
    #include <colorspace_fragment>
    gl_FragColor.rgb = mix(vec3(24.0 / 255.0), gl_FragColor.rgb, ink);
}
