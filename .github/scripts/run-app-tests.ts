import { buildTestImages } from "./utils/app-tests/build-test-images";
import { runSuites } from "./utils/app-tests/run-suites";
import { main } from "./utils/github/main";
import { requireEnv } from "./utils/github/require-env";
import { parseList } from "./utils/parse-list";

// NOTE: the Docker logic (build, stack, network, teardown) is in `scripts/docker`, the same entry as `bun run script:test-project`.
// NOTE: there is no layer cache. The GitHub Actions cache is only readable by the same ref, so a PR cannot read what a push wrote.
if (import.meta.main) {
  await main(async () => {
    const app = requireEnv("APP_NAME");
    const suites = parseList(requireEnv("SUITES"));

    await buildTestImages(app);

    const failed = await runSuites({ app, suites });
    if (failed.length > 0) {
      process.exit(1);
    }
    console.log(`All ${app} suites passed: ${suites.join(", ")}.`);
  });
}
