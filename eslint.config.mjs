import { defineConfig, globalIgnores } from "eslint/config";
import nextCoreWebVitals from "eslint-config-next/core-web-vitals";

export default defineConfig([
  // Keep the starter on the flat config export that actually runs under the pinned ESLint/Next toolchain.
  ...nextCoreWebVitals,
  {
    // The WebGL layer is imperative by design: geometry matrices, shader uniforms
    // and the shared scroll state are mutated every frame inside useFrame. That is
    // the documented react-three-fiber pattern, so the React-compiler immutability
    // heuristic does not apply to these modules.
    files: ["src/components/world/**/*.tsx", "src/components/mission/**/*.tsx", "src/lib/world.ts"],
    rules: {
      "react-hooks/immutability": "off",
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);
