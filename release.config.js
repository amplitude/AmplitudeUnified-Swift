const { readFile, writeFile } = require("node:fs/promises");
const { join } = require("node:path");

module.exports = {
  "branches": ["main"],
  "plugins": [
    ["@semantic-release/commit-analyzer", {
      "preset": "angular",
      "parserOpts": {
        "noteKeywords": ["BREAKING CHANGE", "BREAKING CHANGES", "BREAKING"]
      }
    }],
    ["@semantic-release/release-notes-generator", {
      "preset": "angular",
    }],
    ["@semantic-release/changelog", {
      "changelogFile": "CHANGELOG.md"
    }],
    {
      async prepare(_pluginConfig, { cwd, nextRelease }) {
        const file = join(cwd, "Sources/AmplitudeUnified/Constants.swift");
        const source = await readFile(file, "utf8");
        const versionDeclaration = /unifiedSDKVersion: String = "[^"\r\n]*"/g;
        const replacement = `unifiedSDKVersion: String = "${nextRelease.version}"`;
        const matches = [...source.matchAll(versionDeclaration)];
        if (matches.length !== 1 || matches[0][0] === replacement) {
          throw new Error(`Expected to update exactly one SDK version in ${file}`);
        }
        await writeFile(file, source.replace(versionDeclaration, replacement));
      }
    },
    ["@semantic-release/git", {
      "assets": ["CHANGELOG.md", "Sources/AmplitudeUnified/Constants.swift"],
      "message": "chore(release): ${nextRelease.version} [skip ci]\n\n${nextRelease.notes}"
    }],
  ],
}
