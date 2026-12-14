/**
 * What the test script does about the image of a project: `auto` builds it and then runs the tests, `only` builds it and stops
 * (the CI builds once and runs several suites on it), `skip` runs the tests on an image that is already built.
 */
export type BuildMode = "auto" | "only" | "skip";
