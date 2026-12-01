const HEADERS = { Accept: "application/json", "User-Agent": "terminal-shields" };

const PLATFORMS = [
  ["android", "Android"], ["ios", "iOS"], ["web", "Web"], ["macos", "macOS"],
  ["tvos", "tvOS"], ["visionos", "visionOS"], ["windows", "Windows"],
  ["expoGo", "Expo Go"], ["fireos", "Fire OS"], ["harmony", "HarmonyOS"], ["vegaos", "Vega OS"],
];

export async function fetchReactNativePlatforms(pkg) {
  const url = new URL("https://reactnative.directory/api/library");
  url.searchParams.set("name", pkg);
  const response = await fetch(url, { headers: HEADERS });
  if (response.status === 404) throw new Error("package not found");
  if (!response.ok) throw new Error(`React Native Directory ${response.status}`);
  const packages = await response.json();
  if (!packages || !Object.hasOwn(packages, pkg) || !packages[pkg]) throw new Error("package not found");
  const supported = PLATFORMS.filter(([field]) => packages[pkg][field]).map(([, label]) => label);
  if (!supported.length) throw new Error("no platforms found");
  return { label: "platforms", message: supported.join(" | "), color: "blue" };
}

export default [
  { path: "/react-native-directory/@:scope/:pkg", load: ({ params }) => fetchReactNativePlatforms(`@${params.scope}/${params.pkg}`) },
  { path: "/react-native-directory/:pkg", load: ({ params }) => fetchReactNativePlatforms(params.pkg) },
];
