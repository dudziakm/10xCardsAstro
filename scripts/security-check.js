#!/usr/bin/env node

/**
 * Runs `npm audit` and fails when a vulnerable package has a fix that needs no major update.
 * Advisories without such a fix are listed, but they do not fail the check.
 */

/* eslint-env node */
/* eslint-disable no-console, no-undef */

import { spawnSync } from "child_process";

const { stdout } = spawnSync("npm", ["audit", "--json"], { encoding: "utf-8", maxBuffer: 64 * 1024 * 1024 });
const report = JSON.parse(stdout);

if (!report.vulnerabilities) {
  console.error("npm audit returned no report:", report.message ?? stdout);
  process.exit(1);
}

const hasFix = ({ fixAvailable }) => fixAvailable === true || fixAvailable?.isSemVerMajor === false;
const findings = Object.values(report.vulnerabilities);
const fixable = findings.filter(hasFix);
const waiting = findings.filter((finding) => !hasFix(finding));

waiting.forEach(({ name, severity }) => console.log(`No fix without a major update: ${name} (${severity})`));
fixable.forEach(({ name, severity }) => console.error(`Fix available: ${name} (${severity})`));
console.log(`${fixable.length} to fix now, ${waiting.length} waiting for a release`);

process.exit(fixable.length > 0 ? 1 : 0);
