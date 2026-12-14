/** The Dockerfile every project that is built into an image has, in its folder. */
export const DOCKERFILE = "Dockerfile";

/** The stage of the Dockerfile that is the image to run and deploy. */
export const PRODUCTION_TARGET = "production";

/** The id of the BuildKit secret that holds the build-time envs of a project. The Dockerfile mounts it by this id. */
export const BUILD_ENV_SECRET_ID = "build-env";
