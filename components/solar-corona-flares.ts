export const solarFlareShaders = {
  loops: `
// Each prominence is rooted twice in the stellar limb.
vec2 prominence(float x, float altitude, vec4 shape, float t) {
  float height = max(altitude, 0.0);
  float root = shape.x;
  float width = shape.y;
  float reach = shape.z;
  float seed = shape.w;
  float lift = clamp(height / reach, 0.0, 1.25);
  float drift = lift * (width * 1.24 + .020 * sin(lift * 4.5 + seed));
  float flutter = (noise(vec2(height * 21.0 - t * .48, seed)) - .5) * .013;
  float archX = (x - root + drift + flutter) / width;
  float archY = reach * (1.0 - archX * archX);
  float slope = reach * 2.0 * archX / width;
  float distance = (altitude - archY) / sqrt(1.0 + slope * slope);
  float above = smoothstep(-.005, .018, altitude);
  float top = 1.0 - smoothstep(reach * .94, reach * 1.13, altitude);
  float along = noise(vec2(archX * 8.0 + seed, height * 31.0 - t * .68));
  float pulse = .62 + .38 * noise(vec2(seed + lift * 8.0, t * .75));
  float core = glow(distance, 440.0) * (.42 + along * .58);
  float sheath = glow(distance, 43.0) * (.35 + along * .65);
  return vec2(core, sheath) * above * top * pulse;
}

vec2 solarFlares(float x, float altitude, float t) {
  vec2 flares = prominence(x, altitude, vec4(.66, .046, .17, 4.5), t) * .36;
  flares += prominence(x, altitude, vec4(.76, .064, .255, 8.4), t) * .78;
  flares += prominence(x, altitude, vec4(.781, .099, .301, 9.8), t) * .35;
  flares += prominence(x, altitude, vec4(.845, .053, .31, 13.0), t) * 1.15;
  flares += prominence(x, altitude, vec4(.845, .061, .27, 6.0), t) * .47;
  flares += prominence(x, altitude, vec4(.92, .05, .42, 17.0), t) * 1.1;
  flares += prominence(x, altitude, vec4(.936, .066, .35, 22.0), t) * .46;
  return flares + prominence(x, altitude, vec4(.998, .045, .28, 30.0), t) * .78;
}`,
  streamers: `
// A plume has one root and an open tip. Heating follows its bends while
// fainter wisps peel away from the core and cool at different heights.
vec2 streamer(float x, float altitude, vec4 shape, float t) {
  float lift = max(altitude / shape.y, 0.0);
  if (lift >= 1.0 || altitude < 0.0) return vec2(0.0);

  float seed = shape.w;
  float phase = seed + lift * (5.8 + .07 * seed) - t * .62;
  float curl = sin(phase);
  float eddy = sin(seed * 1.7 + lift * 13.0 - t * .97);
  float center = shape.x + shape.z * lift + lift * (.039 * curl + .011 * eddy);
  float distance = x - center;
  float envelope = smoothstep(0.0, .09, lift) * (1.0 - smoothstep(.47, 1.0, lift));
  float texture = noise(vec2(seed + distance * 190.0, lift * 13.0 - t * 1.12));
  float bend = pow(abs(curl), 7.0) * smoothstep(.09, .32, lift);
  float heat = pow(.5 + .5 * sin(seed + lift * 23.0 - t * 2.05), 4.0);
  float knot = bend * (.28 + .72 * heat);
  float width = mix(.006, .002, lift);
  float core = glow(distance / width, 1.2) * (.33 + .39 * texture + 1.28 * knot);
  float sheath = glow(distance / width, .31) * (.23 + .57 * texture + .49 * knot);

  float separation = (.008 + .037 * lift) * sin(seed + lift * 3.0 + t * .23);
  float wisp = glow(distance + separation, 265.0) * smoothstep(.23, .55, lift);
  core += wisp * (.14 + .36 * texture);
  return vec2(core, sheath) * envelope;
}

vec2 solarFlares(float x, float altitude, float t) {
  vec2 flares = streamer(x, altitude, vec4(.626, .24, -.075, 4.5), t) * .42;
  flares += streamer(x, altitude, vec4(.708, .36, -.109, 8.4), t) * .85;
  flares += streamer(x, altitude, vec4(.779, .24, -.029, 11.1), t) * .63;
  flares += streamer(x, altitude, vec4(.826, .43, -.071, 15.0), t) * 1.27;
  flares += streamer(x, altitude, vec4(.883, .30, .062, 19.0), t) * .75;
  flares += streamer(x, altitude, vec4(.942, .40, -.043, 22.8), t) * 1.38;
  return flares + streamer(x, altitude, vec4(.994, .26, .051, 27.0), t) * .87;
}`,
} as const

export type SolarFlareStyle = keyof typeof solarFlareShaders
